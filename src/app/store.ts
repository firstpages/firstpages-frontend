import { useContext, useSyncExternalStore } from 'react'
import { getAuthenticatedUser, subscribeAuthUser } from '@/features/auth/session'
import { NotificationContext } from './notifications'

export function useStudio() {
  const user = useSyncExternalStore(subscribeAuthUser, getAuthenticatedUser)
  const notify = useContext(NotificationContext)
  return { user, notify }
}
