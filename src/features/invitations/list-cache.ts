import type { QueryClient } from '@tanstack/react-query'
import { invitationListKey, type InvitationSummary } from './api'

type RecentInvitation = Omit<InvitationSummary, 'templateName'> & { templateName?: string }

export async function moveInvitationToFront(queryClient: QueryClient, ownerId: string, invitation: RecentInvitation) {
  const queryKey = invitationListKey(ownerId)
  const current = queryClient.getQueryData<InvitationSummary[]>(queryKey)
  const templateName = invitation.templateName ?? current?.find(item => item.id === invitation.id)?.templateName

  if (!current || templateName === undefined) {
    void queryClient.invalidateQueries({ queryKey, exact: true })
    return
  }

  await queryClient.cancelQueries({ queryKey, exact: true })
  queryClient.setQueryData<InvitationSummary[]>(queryKey, items => items && [
    { ...invitation, templateName },
    ...items.filter(item => item.id !== invitation.id),
  ])
}
