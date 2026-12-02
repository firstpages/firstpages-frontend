import { onSessionRejected } from '@/lib/http'
import { authApi, type AuthSession } from './api'
import { createSessionCoordinator } from './session-coordinator'

type AuthenticatedUser = Extract<AuthSession, { status: 'authenticated' }>['user']
let user: AuthenticatedUser | null = null
const userListeners = new Set<() => void>()

function adoptUser(next: AuthenticatedUser | null) {
  if (next?.id === user?.id && next?.name === user?.name && next?.profileImageUrl === user?.profileImageUrl) return
  user = next
  userListeners.forEach(listener => listener())
}

const sessions = createSessionCoordinator(authApi.getSession, session => {
  adoptUser(session.status === 'authenticated' ? session.user : null)
})

export const refreshAuthSession = sessions.read
export const getAuthenticatedUser = () => user

export function subscribeAuthUser(listener: () => void) {
  userListeners.add(listener)
  return () => { userListeners.delete(listener) }
}

onSessionRejected(() => adoptUser(null))

export function logoutSession() {
  return sessions.change(() => authApi.logout())
}


export function withdrawSession() {
  return sessions.change(authApi.withdraw)
}
