import type { OnboardingSession, RegistrationInput } from './api'

export interface AuthIntent { id: string; next: string; template?: string; favorite?: string }
const intentKey = 'firstpage-auth-intent'

export function localDestination(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || Array.from(value).some(char => char.charCodeAt(0) < 32)) return '/'
  try {
    const parsed = new URL(value, 'https://firstpage.invalid')
    if (parsed.origin !== 'https://firstpage.invalid' || parsed.pathname === '/login' || parsed.pathname.startsWith('/auth/')) return '/'
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch { return '/' }
}
export function contextParams(params: URLSearchParams): URLSearchParams {
  const result = new URLSearchParams()
  for (const key of ['next', 'template', 'favorite']) { const value = params.get(key); if (value) result.set(key, key === 'next' ? localDestination(value) : value) }
  return result
}
export function authPath(path: string, params: URLSearchParams): string { const query = contextParams(params).toString(); return `${path}${query ? `?${query}` : ''}` }
export function authIntentParams(intent: AuthIntent): URLSearchParams {
  const params = new URLSearchParams({ next: intent.next })
  if (intent.template) params.set('template', intent.template)
  if (intent.favorite) params.set('favorite', intent.favorite)
  return params
}
export function authDestination(intent: AuthIntent): string {
  const url = new URL(localDestination(intent.next), 'https://firstpage.invalid')
  if (url.pathname === '/' && intent.template) url.pathname = `/templates/${encodeURIComponent(intent.template)}`
  if (intent.favorite) url.searchParams.set('favorite', intent.favorite)
  return `${url.pathname}${url.search}${url.hash}`
}
export function beginAuthIntent(params: URLSearchParams): AuthIntent {
  const intent: AuthIntent = { id: crypto.randomUUID(), next: localDestination(params.get('next')), template: params.get('template') || undefined, favorite: params.get('favorite') || undefined }
  // Only navigation intent is stored here. Server session identity and OAuth secrets never are.
  sessionStorage.setItem(intentKey, JSON.stringify(intent))
  return intent
}
export function readAuthIntent(params: URLSearchParams): AuthIntent {
  try {
    const value = JSON.parse(sessionStorage.getItem(intentKey) || 'null') as AuthIntent | null
    if (value && typeof value.id === 'string' && value.id && typeof value.next === 'string') return { id: value.id, next: localDestination(value.next), template: typeof value.template === 'string' ? value.template : undefined, favorite: typeof value.favorite === 'string' ? value.favorite : undefined }
  } catch { /* Invalid/blocked storage must not grant a session. */ }
  // A direct callback is not a request to create/favorite anything from its URL.
  void params
  const fallback: AuthIntent = { id: crypto.randomUUID(), next: '/' }
  try { sessionStorage.setItem(intentKey, JSON.stringify(fallback)) } catch { /* Default-only continuation still works without session storage. */ }
  return fallback
}
export function finishAuthIntent(intent: AuthIntent) {
  try { const stored = JSON.parse(sessionStorage.getItem(intentKey) || 'null'); if (stored?.id === intent.id) sessionStorage.removeItem(intentKey) } catch { /* Blocked storage cannot prevent routing. */ }
}
export function registrationInput(session: OnboardingSession, nickname: string, accepted: Record<string, boolean>, now = Date.now()): RegistrationInput {
  if (Date.parse(session.expiresAt) <= now) throw new Error('카카오 인증이 만료됐어요. 시작 화면에서 다시 인증해 주세요.')
  const name = nickname.trim()
  if (!name || name.length > 30) throw new Error('닉네임은 공백을 제외하고 1~30자로 입력해 주세요.')
  if (session.documents.some(doc => !doc.version || !accepted[doc.id])) throw new Error('필수 동의 항목을 확인하고 동의해 주세요.')
  return { nickname: name, consents: session.documents.map(doc => ({ id: doc.id, version: doc.version, accepted: true })) }
}
