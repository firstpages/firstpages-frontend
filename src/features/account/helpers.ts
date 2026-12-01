import { queryOptions, skipToken } from '@tanstack/react-query'
import { invitationsApi, type InvitationSummary } from '@/features/invitations/api'

export function invitationCardUpdatedAtOptions(invitation: InvitationSummary | undefined, ownerId: string, listUpdatedAt: number, active: boolean) {
  const id = invitation?.id
  return queryOptions({
    queryKey: ['invitation-card-updated-at', ownerId, id, listUpdatedAt],
    queryFn: id ? async ({ signal }) => (await invitationsApi.getDetail(id, ownerId, signal)).updatedAt : skipToken,
    enabled: Boolean(id && active && !invitation?.updatedAt),
    retry: false,
    staleTime: Infinity,
  })
}

const updatedDateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function invitationUpdatedDate(value: string) {
  // Preserve the calendar date when the API supplies a timestamp without an offset.
  const zoned = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)
  const date = new Date(zoned ? value : `${value.slice(0, 10)}T12:00:00+09:00`)
  if (Number.isNaN(date.getTime())) return ''
  return updatedDateFormat.formatToParts(date).filter(part => part.type !== 'literal').map(part => part.value).join('.')
}

export function responseDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date)
}

export const sideLabels = { groom: '신랑 측', bride: '신부 측' }
