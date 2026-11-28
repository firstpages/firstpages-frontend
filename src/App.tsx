import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { StudioProvider } from '@/app/StudioProvider'
import { router } from '@/app/router'
import { getAuthenticatedUser, subscribeAuthUser } from '@/features/auth/session'
import { invitationListKey } from '@/features/invitations/api'
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 60_000, refetchOnWindowFocus: false } } })

export default function App() {
  useEffect(() => {
    let ownerId = getAuthenticatedUser()?.id
    return subscribeAuthUser(() => {
      const nextOwnerId = getAuthenticatedUser()?.id
      if (ownerId !== undefined && ownerId !== nextOwnerId) {
        queryClient.removeQueries({ queryKey: invitationListKey(ownerId), exact: true })
      }
      ownerId = nextOwnerId
    })
  }, [])

  return <QueryClientProvider client={queryClient}><StudioProvider><RouterProvider router={router} /></StudioProvider></QueryClientProvider>
}
