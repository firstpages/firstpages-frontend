import axios, { type InternalAxiosRequestConfig } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim() || '/api'
const csrfHeader = 'X-XSRF-TOKEN'
const safeMethods = new Set(['get', 'head', 'options'])

// The browser sends the HttpOnly access/refresh cookies; JavaScript never reads them.
export const http = axios.create({ baseURL, withCredentials: true, withXSRFToken: false, timeout: 15000 })
export const publicHttp = axios.create({
  baseURL,
  adapter: 'fetch',
  withCredentials: false,
  withXSRFToken: false,
  // Prevent the adapter from adding a User-Agent header that can trigger CORS preflight.
  headers: { 'User-Agent': false },
  timeout: 15000,
})

function browserOrigin() {
  return typeof window !== 'undefined' && window.location ? window.location.origin : 'http://localhost'
}

function csrfCookie(): string | null {
  if (typeof document === 'undefined' || new URL(baseURL, browserOrigin()).origin !== browserOrigin()) return null
  const value = document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith('XSRF-TOKEN='))?.slice('XSRF-TOKEN='.length)
  if (!value) return null
  try { return decodeURIComponent(value) } catch { return null }
}

function responseToken(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null
  if ('data' in body && body.data && typeof body.data === 'object' && 'token' in body.data && typeof body.data.token === 'string' && body.data.token.trim()) return body.data.token
  if ('token' in body && typeof body.token === 'string' && body.token.trim()) return body.token
  return null
}

let pendingCsrf: Promise<string> | undefined

/** Fetch a fresh token for each mutation batch, since login/logout can rotate it. */
export function requestCsrfToken(): Promise<string> {
  if (!pendingCsrf) {
    pendingCsrf = http.get<unknown>('/csrf').then(response => {
      const token = responseToken(response.data) ?? csrfCookie()
      if (!token) throw new Error('보안 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
      return token
    }).catch(error => {
      const token = csrfCookie()
      if (axios.isAxiosError(error) && error.response?.status === 401 && token) return token
      throw error
    }).finally(() => { pendingCsrf = undefined })
  }
  return pendingCsrf
}

function validateApiDestination(config: InternalAxiosRequestConfig) {
  const api = new URL(baseURL, browserOrigin())
  const destination = new URL(http.getUri(config), browserOrigin())
  const apiPath = api.pathname.replace(/\/$/, '')
  if (!['http:', 'https:'].includes(destination.protocol) || destination.origin !== api.origin || (apiPath && destination.pathname !== apiPath && !destination.pathname.startsWith(`${apiPath}/`)) || destination.username || destination.password) {
    throw new Error('설정된 API 주소로만 요청할 수 있어요.')
  }
  return destination.pathname.slice(apiPath.length)
}

publicHttp.interceptors.request.use(config => {
  validateApiDestination(config)
  config.withCredentials = false
  config.withXSRFToken = false
  return config
})

type SessionRequest = InternalAxiosRequestConfig & { authRevision?: number; authRetried?: boolean; logoutRevision?: number }
const authExceptions = new Set(['/csrf', '/auth/reissue', '/auth/logout'])
const rejectedSessionListeners = new Set<() => void>()
let authRevision = 0
let logoutRevision = 0
let pendingReissue: Promise<void> | undefined
let pendingLogout: Promise<void> | undefined

export function onSessionRejected(listener: () => void) {
  rejectedSessionListeners.add(listener)
  return () => { rejectedSessionListeners.delete(listener) }
}

function reissueSession() {
  pendingReissue ??= http.post<{ success: boolean }>('/auth/reissue').then(({ data }) => {
    if (data?.success !== true) throw new Error('로그인 정보를 갱신하지 못했어요.')
    authRevision++
  }).finally(() => { pendingReissue = undefined })
  return pendingReissue
}

function clearClientSession() {
  logoutRevision++
  rejectedSessionListeners.forEach(listener => listener())
}

export async function withdrawFromServer() {
  if (pendingReissue) await pendingReissue.catch(() => {})
  try {
    const { data } = await http.delete<{ success: boolean; data: null }>('/users/me')
    if (data?.success !== true || data.data !== null) throw new Error('Withdrawal response could not be verified')
  } catch (error) {
    if (!axios.isAxiosError<{ code?: string }>(error) ||
      error.response?.status !== 404 || error.response.data?.code !== 'USER_NOT_FOUND') throw error
    clearClientSession()
    return 'missing' as const
  }
  clearClientSession()
  return 'withdrawn' as const
}

export function logoutFromServer() {
  pendingLogout ??= (async () => {
    if (pendingReissue) await pendingReissue.catch(() => {})
    const { data } = await http.post<{ success: boolean }>('/auth/logout')
    if (data?.success !== true) throw new Error('로그아웃을 다시 시도해 주세요')
    clearClientSession()
  })().finally(() => { pendingLogout = undefined })
  return pendingLogout
}

http.interceptors.request.use(async (config: SessionRequest) => {
  validateApiDestination(config)
  config.authRevision = authRevision
  config.logoutRevision = logoutRevision
  config.withCredentials = true
  config.withXSRFToken = false
  if (!safeMethods.has(config.method?.toLowerCase() || 'get')) config.headers.set(csrfHeader, await requestCsrfToken())
  return config
})

http.interceptors.response.use(undefined, async error => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error
  const config: SessionRequest = error.config
  if (authExceptions.has(validateApiDestination(config)) || pendingLogout || config.logoutRevision !== logoutRevision) throw error
  if (config.authRetried) {
    rejectedSessionListeners.forEach(listener => listener())
    throw error
  }
  try {
    if (pendingReissue || config.authRevision === authRevision) await reissueSession()
  } catch (cause) {
    if (axios.isAxiosError(cause) && cause.response?.status === 401) {
      rejectedSessionListeners.forEach(listener => listener())
      throw error
    }
    throw cause
  }
  if (pendingLogout || config.logoutRevision !== logoutRevision) throw error
  config.authRetried = true
  return http(config)
})
