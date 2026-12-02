import { z } from 'zod'
import { http, logoutFromServer, withdrawFromServer } from '@/lib/http'

export const consentDocumentSchema = z.object({
  id: z.enum(['terms', 'privacy']), version: z.string().min(1), title: z.string().min(1),
  required: z.literal(true), content: z.string().min(1),
})
const profileImageSchema = z.url({ protocol: /^https$/ }).optional().catch(undefined)
const registeredUserSchema = z.object({ id: z.string().min(1), name: z.string().trim().min(1).max(30), provider: z.literal('kakao'), profileImageUrl: profileImageSchema })
const sessionSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('anonymous') }),
  z.object({ status: z.literal('profile_required'), userId: z.string().min(1) }),
  z.object({ status: z.literal('onboarding_required'), expiresAt: z.string().datetime(), suggestedNickname: z.string().optional(), documents: z.array(consentDocumentSchema).max(2).refine(docs => new Set(docs.map(doc => doc.id)).size === docs.length) }),
  z.object({ status: z.literal('authenticated'), user: registeredUserSchema }),
])
export type ConsentDocument = z.infer<typeof consentDocumentSchema>
export type AuthSession = z.infer<typeof sessionSchema>
export type OnboardingSession = Extract<AuthSession, { status: 'onboarding_required' }>
export interface RegistrationInput { nickname: string; consents: { id: ConsentDocument['id']; version: string; accepted: true }[] }
export function parseAuthSession(value: unknown): AuthSession { return sessionSchema.parse(value) }

const currentUserSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    nickname: z.string().trim().max(50).nullable(),
    profileImageUrl: profileImageSchema,
  }),
})

/** Only the credentialed /users/me response establishes identity, never URL or stored claims. */
export function parseCurrentUser(value: unknown): AuthSession {
  const { data } = currentUserSchema.parse(value)
  return data.nickname
    ? { status: 'authenticated', user: { id: String(data.id), name: data.nickname, provider: 'kakao', ...(data.profileImageUrl ? { profileImageUrl: data.profileImageUrl } : {}) } }
    : { status: 'profile_required', userId: String(data.id) }
}

export const authApi = {
  async getSession(): Promise<AuthSession> {
    try { return parseCurrentUser((await http.get<unknown>('/users/me')).data) }
    catch (error) { if (typeof error === 'object' && error && 'response' in error && (error.response as { status?: number })?.status === 401) return { status: 'anonymous' }; throw error }
  },
  logout: logoutFromServer,
  withdraw: withdrawFromServer,
}

export function getKakaoAuthUrl(): string | null {
  const configured = import.meta.env.VITE_KAKAO_AUTH_URL?.trim()
  if (!configured) return null
  try {
    const origin = window.location.origin
    const url = new URL(configured, origin)
    if (!['https:', 'http:'].includes(url.protocol)) return null
    return url.toString()
  } catch { return null }
}
