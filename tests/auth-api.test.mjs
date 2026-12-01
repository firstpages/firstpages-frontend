import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AxiosError } from 'axios'
import { createServer } from 'vite'

class MemoryStorage {
  values = new Map()
  getItem(key) { return this.values.get(key) ?? null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
  clear() { this.values.clear() }
}

globalThis.window = { location: { origin: 'http://localhost:5173' } }
globalThis.document = { cookie: '' }
globalThis.sessionStorage = new MemoryStorage()
const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-auth-api-vite-'))
const server = await createServer({
  configFile: false,
  envDir: false,
  cacheDir,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  define: {
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify('http://localhost:8080/api'),
    'import.meta.env.VITE_KAKAO_AUTH_URL': JSON.stringify('http://localhost:8080/oauth2/authorization/kakao'),
  },
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
after(async () => {
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
})

const { authApi, parseCurrentUser, getKakaoAuthUrl } = await server.ssrLoadModule('/src/features/auth/api.ts')
const flow = await server.ssrLoadModule('/src/features/auth/flow.ts')
const session = await server.ssrLoadModule('/src/features/auth/session.ts')
const { http } = await server.ssrLoadModule('/src/lib/http.ts')
const response = (config, data, status = 200) => ({ config, data, status, statusText: String(status), headers: {} })
const envelope = data => ({ success: true, code: 'SUCCESS', message: '성공', data })

await test('current-user response distinguishes incomplete profiles from authenticated users', () => {
  assert.deepEqual(parseCurrentUser(envelope({ id: 9, nickname: null })), { status: 'profile_required', userId: '9' })
  assert.deepEqual(parseCurrentUser(envelope({ id: 9, nickname: '  첫장  ' })), {
    status: 'authenticated', user: { id: '9', name: '첫장', provider: 'kakao' },
  })
  assert.deepEqual(parseCurrentUser(envelope({ id: 9, nickname: '   ' })), { status: 'profile_required', userId: '9' })
})

await test('only valid successful backend user responses establish identity', () => {
  for (const body of [null, {}, { success: false, data: { id: 9, nickname: '첫장' } }, { success: true }, { success: true, data: null }, { id: 9, nickname: '첫장' }]) {
    assert.throws(() => parseCurrentUser(body))
  }
  for (const id of [undefined, null, '9', 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity, NaN]) {
    assert.throws(() => parseCurrentUser(envelope({ id, nickname: '첫장' })))
  }
  for (const nickname of [undefined, 7, true, {}, [], '가'.repeat(51)]) {
    assert.throws(() => parseCurrentUser(envelope({ id: 9, nickname })))
  }
})

await test('session lookup uses credentialed /users/me and never the old session or refresh endpoints', async () => {
  const requests = []
  http.defaults.adapter = async config => { requests.push(config); return response(config, envelope({ id: 9, nickname: '첫장' })) }
  assert.deepEqual(await authApi.getSession(), { status: 'authenticated', user: { id: '9', name: '첫장', provider: 'kakao' } })
  assert.equal(requests.length, 1)
  assert.equal(requests[0].method, 'get')
  assert.equal(http.getUri(requests[0]), 'http://localhost:8080/api/users/me')
  assert.equal(requests[0].withCredentials, true)
  assert.equal(requests[0].headers.get('Authorization'), undefined)
})

await test('401 becomes anonymous when the server has no refresh token', async () => {
  const requests = []
  document.cookie = ''
  http.defaults.adapter = async config => {
    requests.push(config.url)
    if (config.url === '/csrf') return response(config, envelope({ token: 'login-token' }))
    const code = config.url === '/auth/reissue' ? 'REFRESH_TOKEN_NOT_FOUND' : 'UNAUTHORIZED'
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response(config, { code }, 401))
  }
  assert.deepEqual(await authApi.getSession(), { status: 'anonymous' })
  assert.deepEqual(requests, ['/users/me', '/csrf', '/auth/reissue'])
})

await test('non-401 errors and malformed successful user responses remain failures', async () => {
  for (const status of [403, 404, 500]) {
    let requests = 0
    const failure = new AxiosError('Backend failure', 'ERR_BAD_RESPONSE', undefined, undefined, { status })
    http.defaults.adapter = async () => { requests++; throw failure }
    await assert.rejects(authApi.getSession(), error => error === failure)
    assert.equal(requests, 1)
  }
  const failure = new Error('Network unavailable')
  http.defaults.adapter = async () => { throw failure }
  await assert.rejects(authApi.getSession(), error => error === failure)
  http.defaults.adapter = async config => response(config, { success: false, data: { id: 9, nickname: '첫장' } })
  await assert.rejects(authApi.getSession())
})

await test('Kakao login opens the configured Spring Security start URL without invented return parameters', () => {
  assert.equal(getKakaoAuthUrl(), 'http://localhost:8080/oauth2/authorization/kakao')
  assert.equal(new URL(getKakaoAuthUrl()).search, '')
})

await test('stored navigation intent survives a callback without query parameters and a login retry', () => {
  sessionStorage.clear()
  const original = flow.beginAuthIntent(new URLSearchParams({ next: '/invitations?filter=draft#active', template: 'our-moment', favorite: 'classic' }))
  const callback = flow.readAuthIntent(new URLSearchParams())
  assert.deepEqual(callback, original)
  const retryUrl = new URL(flow.authPath('/login', flow.authIntentParams(callback)), window.location.origin)
  assert.equal(retryUrl.pathname, '/login')
  assert.equal(retryUrl.searchParams.get('next'), original.next)
  assert.equal(retryUrl.searchParams.get('template'), original.template)
  assert.equal(retryUrl.searchParams.get('favorite'), original.favorite)
  // The retry rebuilds the same requested action even if the old intent was cleared.
  sessionStorage.clear()
  const retried = flow.beginAuthIntent(retryUrl.searchParams)
  assert.notEqual(retried.id, original.id)
  assert.deepEqual({ ...retried, id: original.id }, original)
  assert.deepEqual(flow.readAuthIntent(new URLSearchParams()), retried)
  assert.equal(flow.authDestination(retried), '/invitations?filter=draft&favorite=classic#active')
  flow.finishAuthIntent(retried)
  assert.equal(sessionStorage.getItem('firstpage-auth-intent'), null)
})

await test('a direct callback cannot manufacture a requested action or external destination', () => {
  sessionStorage.clear()
  const intent = flow.readAuthIntent(new URLSearchParams({ next: 'https://unrelated.example', template: 'our-moment', favorite: 'classic' }))
  assert.equal(intent.next, '/')
  assert.equal(intent.template, undefined)
  assert.equal(intent.favorite, undefined)
})

await test('logout clears the verified user after the server confirms the cookie logout', async () => {
  const requests = []
  document.cookie = 'XSRF-TOKEN=stale-token'
  http.defaults.adapter = async config => {
    requests.push(config)
    if (config.url === '/users/me') return response(config, envelope({ id: 9, nickname: '첫장' }))
    if (config.url === '/csrf') return response(config, envelope({ token: 'logout-token' }))
    return response(config, envelope(null))
  }
  await session.refreshAuthSession()
  assert.equal(session.getAuthenticatedUser().id, '9')
  await session.logoutSession()
  assert.equal(session.getAuthenticatedUser(), null)
  assert.deepEqual(requests.map(config => config.url), ['/users/me', '/csrf', '/auth/logout'])
  assert.equal(requests.at(-1).method, 'post')
  assert.equal(requests.at(-1).data, undefined)
  assert.equal(requests.at(-1).headers.get('X-XSRF-TOKEN'), 'logout-token')
  assert.equal(requests.at(-1).withCredentials, true)
})
