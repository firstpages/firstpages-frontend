import { useRef, useState } from 'react'
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { useStudio } from '@/app/store'
import { Button } from '@/components/ui/button'
import { BottomAction } from '@/components/ui/bottom-action'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { ModalPopup } from '@/components/ui/modal-popup'
import { invitationListKey, type InvitationSummary } from '@/features/invitations/api'
import { getInvitationDisplayTitle } from '@/features/invitations/management-title'
import type { GuestbookEntry } from '@/features/invitations/types'
import { guestbookApi, guestbookErrorCode } from '@/features/responses/guestbook-api'
import { GuestbookEmpty, GuestbookList } from '@/features/responses/GuestbookList'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { AccountPrompt } from './AccountPrompt'
import './account.css'
import './response-management.css'

export function GuestbookManagement({ invitationId }: { invitationId: string }) {
  const { user } = useStudio()
  if (!user) return <div className="page-content content-scroll-region" tabIndex={0}><AccountPrompt next={`/invitations/${encodeURIComponent(invitationId)}/guestbook`} /></div>
  return <OwnerGuestbook key={user.id} ownerId={user.id} invitationId={invitationId} />
}

function OwnerGuestbook({ ownerId, invitationId }: { ownerId: string; invitationId: string }) {
  const { notify } = useStudio()
  const client = useQueryClient()
  const queryKey = ['guestbook', ownerId, invitationId] as const
  const query = useInfiniteQuery({
    queryKey,
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => guestbookApi.list(invitationId, pageParam, signal),
    getNextPageParam: page => page.page + 1 < page.totalPages ? page.page + 1 : undefined,
    gcTime: 0,
    retry: false,
  })
  const invitation = client.getQueryData<InvitationSummary[]>(invitationListKey(ownerId))?.find(item => item.id === invitationId)
  const entries = Array.from(new Map(query.data?.pages.flatMap(page => page.items.map(item => [item.id, item]))).values())
  const [target, setTarget] = useState<GuestbookEntry | null>(null)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const deleting = useRef(false)
  const contentScroll = useRef<HTMLDivElement>(null)
  const setContentScroll = useScrollbarGutter(contentScroll)
  const canLoadMore = query.hasNextPage && entries.length > 0

  function confirmDelete(entry: GuestbookEntry) {
    if (deleting.current || target) return
    setTarget(entry)
    setOpen(true)
  }

  function dismiss() {
    if (!deleting.current) setOpen(false)
  }

  async function remove() {
    if (!target || !open || deleting.current) return
    deleting.current = true
    setPending(true)
    try {
      await guestbookApi.delete(invitationId, target.id)
      notify('축하 메시지를 삭제했어요')
    } catch (error) {
      if (guestbookErrorCode(error) !== 'GUESTBOOK_NOT_FOUND') {
        notify('메시지를 삭제하지 못했어요', 'error')
        return
      }
      notify('이미 삭제된 메시지예요', 'info')
    } finally {
      deleting.current = false
      setPending(false)
    }
    setOpen(false)
    contentScroll.current?.scrollTo({ top: 0, behavior: 'instant' })
    // A deletion shifts the boundaries of every later page.
    await client.resetQueries({ queryKey, exact: true })
  }

  return <div className="content-frame">
    <div ref={setContentScroll} className="content-scroll-region" role="region" aria-label="축하 메시지 목록" tabIndex={0}>
      <div className="management-page guestbook-management-page page-content">
        {invitation && <div className="account-heading management-heading"><h1>{getInvitationDisplayTitle(invitation.managementTitle)}</h1><p>하객이 남겨준 축하 메시지를 확인해요.</p></div>}
        {query.isPending ? <div className="empty-state" role="status"><LoadingSpinner /><span className="sr-only">메시지를 불러오고 있어요</span></div>
          : !query.data ? <div className="empty-state"><h2>방명록을 불러오지 못했어요</h2><Button variant="secondary" onClick={() => void query.refetch()}>다시 시도</Button></div>
          : entries.length === 0 ? <GuestbookEmpty />
          : <>
            <GuestbookList entries={entries} onDelete={confirmDelete} />
            {query.isFetchNextPageError && <p className="guest-response-error" role="status">메시지를 더 불러오지 못했어요.</p>}
          </>}
      </div>
    </div>
    {canLoadMore ? <BottomAction targetRef={contentScroll}>
      <Button type="button" size="lg" className="management-more" disabled={query.isFetching} loadingLabel={query.isFetchingNextPage ? '불러오는 중' : undefined} onClick={() => { if (!query.isFetching) void query.fetchNextPage({ cancelRefetch: false }) }}>더 보기</Button>
    </BottomAction> : <ScrollFade targetRef={contentScroll} className="page-scroll-fade" />}

    <ModalPopup open={open} onOpenChange={value => { if (!value) dismiss() }} onOpenChangeComplete={value => { if (!value) setTarget(null) }} title="축하 메시지를 삭제할까요?" description="삭제하면 되돌릴 수 없어요." footer={<div className="account-confirm-actions">
      <Button type="button" variant="secondary" onClick={dismiss} disabled={pending}>취소</Button>
      <Button type="button" variant="destructive" loadingLabel={pending ? '삭제 중' : undefined} onClick={() => void remove()}>삭제하기</Button>
    </div>} />
  </div>
}
