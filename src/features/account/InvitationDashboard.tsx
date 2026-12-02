import { Check, ChevronRight, CircleAlert, ExternalLink, Eye, EyeOff, Link as LinkIcon, MessageCircle, MessageSquare, RotateCw, Trash2, Users, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useStudio } from '@/app/store'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { ModalPopup } from '@/components/ui/modal-popup'
import { Button } from '@/components/ui/button'
import { IllustratedEmptyState } from '@/components/ui/illustrated-empty-state'
import { LoadingIndicator, LoadingSpinner } from '@/components/ui/loading-spinner'
import { ListSortToggle } from '@/components/ui/list-sort-toggle'
import { PageHeading } from '@/components/layout/PageHeading'
import { invitationListKey, invitationsApi, isInvitationVersionConflict, publicInvitationKey, type InvitationSummary } from '@/features/invitations/api'
import { getInvitationDisplayTitle } from '@/features/invitations/management-title'
import { validateInvitationSave } from '@/features/invitations/validation'
import { copyText } from '@/lib/browser'
import { kakaoShareKey, loadKakaoShare, versionKakaoShareUrl } from '@/lib/kakao-share'
import { AccountPrompt } from './AccountPrompt'
import { InvitationCarousel } from './InvitationCarousel'
import { InvitationHeartQr } from './InvitationHeartQr'
import { invitationCardUpdatedAtOptions } from './helpers'
import { useInvitationCardImages } from './use-invitation-card-images'
import './account.css'

type Overlay = { action: 'menu' | 'delete' | 'qr'; invitation: InvitationSummary } | { action: 'share'; url: string; publicId: string }

const emptyTitleByFilter = {
  all: '아직 생성한 청첩장이 없어요',
  DRAFT: '작성 중인 청첩장이 없어요',
  PUBLISHED: '현재 공개 중인 청첩장이 없어요',
}

export function InvitationDashboard() {
  const { user, notify } = useStudio()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const listKey = invitationListKey(user?.id)
  const query = useQuery({
    queryKey: listKey,
    queryFn: ({ signal }) => invitationsApi.list(signal),
    enabled: Boolean(user),
    staleTime: Infinity,
    retry: false,
  })
  const invitations = query.data ?? []
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const queuedOverlay = useRef<Overlay | null>(null)
  const working = useRef(false)
  const [pending, setPending] = useState(false)
  const [filter, setFilter] = useState<'all' | InvitationSummary['status']>('all')
  const [sort, setSort] = useState<'latest' | 'title'>('latest')
  const [copied, setCopied] = useState(false)
  const publishedCount = invitations.filter(invitation => invitation.status === 'PUBLISHED').length
  const visible = invitations.filter(invitation => filter === 'all' || invitation.status === filter)
  if (sort === 'title') {
    visible.sort((a, b) => getInvitationDisplayTitle(a.managementTitle).localeCompare(getInvitationDisplayTitle(b.managementTitle), 'ko'))
  }
  const dashboardRef = useRef<HTMLDivElement>(null)
  const images = useInvitationCardImages(user && query.isSuccess ? visible : [], dashboardRef)
  const firstInvitation = visible[0]
  const firstDate = useQuery(invitationCardUpdatedAtOptions(firstInvitation, user?.id ?? '', query.dataUpdatedAt, Boolean(user && query.isSuccess)))
  const bodyLoading = Boolean(user && (query.isPending || (query.isSuccess && (
    images.isLoading || (firstInvitation && !firstInvitation.updatedAt && firstDate.isPending)
  ))))
  const heading = <PageHeading title="내 청첩장" meta={user && query.isSuccess && !bodyLoading && <p className="dashboard-summary"><span>총 <strong>{invitations.length}장</strong></span><span>공개 중 <strong>{publishedCount}장</strong></span></p>} />
  const qrInvitation = overlay?.action === 'qr' ? overlay.invitation : null
  const qrAddress = useQuery({
    queryKey: ['invitation-qr-address', user?.id, qrInvitation?.id],
    queryFn: async ({ signal }) => {
      if (!qrInvitation) throw new Error('Invitation is required')
      const detail = await invitationsApi.getDetail(qrInvitation.id, user?.id, signal)
      if (detail.status !== 'PUBLISHED') return null
      return new URL(`/i/${encodeURIComponent(detail.publicId)}`, window.location.origin).href
    },
    enabled: Boolean(user && qrInvitation?.status === 'PUBLISHED' && overlayOpen),
    refetchOnWindowFocus: false,
    retry: false,
  })
  const qrNeedsPublication = qrInvitation?.status === 'DRAFT' || (qrAddress.isSuccess && !qrAddress.isFetching && qrAddress.data === null)
  const localShareOrigin = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
    || window.location.hostname.endsWith('.localhost')
  const kakaoShare = useQuery({
    queryKey: ['kakao-share-sdk'],
    queryFn: loadKakaoShare,
    enabled: Boolean(!localShareOrigin && kakaoShareKey && overlayOpen && (
      overlay?.action === 'share' || (overlay?.action === 'menu' && overlay.invitation.status === 'PUBLISHED')
    )),
    staleTime: Infinity,
    retry: false,
  })
  const share = overlay?.action === 'share' ? overlay : null
  const kakaoAddress = useQuery({
    queryKey: ['invitation-kakao-address', share?.url],
    queryFn: async () => {
      if (!share) throw new Error('Share URL is required')
      const published = await invitationsApi.getPublic(share.publicId)
      if (!published) throw new Error('Published invitation is unavailable')
      const { heroPhoto, shareTitle, shareDescription } = published.content
      return versionKakaoShareUrl(share.url, {
        image: heroPhoto?.url ?? '',
        title: shareTitle,
        description: shareDescription,
      })
    },
    enabled: Boolean(!localShareOrigin && kakaoShareKey && overlayOpen && share),
    refetchOnWindowFocus: false,
    retry: false,
  })
  const kakaoPreparing = kakaoShare.isFetching || kakaoAddress.isFetching
  if (!user) return <div className="dashboard-page page-content">{heading}<AccountPrompt next="/invitations" headingLevel="h2" /></div>

  const menuInvitation = overlay?.action === 'menu' ? overlay.invitation : null
  const deleteInvitation = overlay?.action === 'delete' ? overlay.invitation : null
  const sharing = overlay?.action === 'share'

  function transitionTo(next: Overlay | null) {
    queuedOverlay.current = next
    setOverlayOpen(false)
  }

  function finishClosing(action: Overlay['action']) {
    if (overlayOpen || overlay?.action !== action) return
    const next = queuedOverlay.current
    queuedOverlay.current = null
    setOverlay(next)
    setCopied(false)
    setOverlayOpen(Boolean(next))
  }

  function openInvitationOverlay(action: 'menu' | 'qr', invitation: InvitationSummary) {
    if (working.current) return
    setOverlay({ action, invitation })
    setOverlayOpen(true)
  }

  function dismiss() {
    if (!working.current) transitionTo(null)
  }

  async function actOnInvitation(action: 'view' | 'share' | 'publish' | 'unpublish' | 'delete') {
    const invitation = action === 'delete' ? deleteInvitation : menuInvitation
    if (!invitation || !overlayOpen || working.current) return
    working.current = true
    setPending(true)
    try {
      if (action === 'unpublish' || action === 'delete') {
        if (action === 'delete') await invitationsApi.delete(invitation.id)
        else await invitationsApi.unpublish(invitation.id)

        await queryClient.cancelQueries({ queryKey: listKey, exact: true })
        queryClient.setQueryData<InvitationSummary[]>(listKey, current => current?.flatMap(item =>
          item.id !== invitation.id ? [item] : action === 'delete' ? [] : [{ ...item, status: 'DRAFT' }],
        ))
        queryClient.removeQueries({ queryKey: publicInvitationKey(), type: 'inactive' })
        transitionTo(null)
        notify(action === 'delete' ? '청첩장을 삭제했어요' : '청첩장을 비공개로 전환했어요')
        return
      }
      const detail = await invitationsApi.getDetail(invitation.id, user?.id)
      if (action === 'publish') {
        if (validateInvitationSave(detail.content, true).length) {
          notify('필수 항목을 모두 입력해 주세요', 'error')
          return
        }
        const published = await invitationsApi.publish(detail.id, detail.version)
        queryClient.removeQueries({ queryKey: publicInvitationKey(published.publicId), exact: true })
        transitionTo(null)
        void queryClient.invalidateQueries({ queryKey: listKey })
        notify('청첩장을 공개했어요')
        return
      }
      if (detail.status !== 'PUBLISHED') {
        notify('공개 중인 청첩장을 확인해 주세요', 'error')
        return
      }
      const path = `/i/${encodeURIComponent(detail.publicId)}`
      if (action === 'share') transitionTo({ action: 'share', publicId: detail.publicId, url: new URL(path, window.location.origin).href })
      else navigate(path)
    } catch (error) {
      const failureMessage = {
        view: '공개 링크를 불러오지 못했어요',
        share: '공개 링크를 불러오지 못했어요',
        publish: '청첩장을 공개하지 못했어요',
        unpublish: '비공개로 전환하지 못했어요',
        delete: '청첩장을 삭제하지 못했어요',
      }[action]
      notify(isInvitationVersionConflict(error) ? '최신 내용을 다시 확인해 주세요' : failureMessage, 'error')
    } finally {
      working.current = false
      setPending(false)
    }
  }

  async function copyLink(url: string) {
    if (working.current) return
    working.current = true
    setPending(true)
    try {
      const success = await copyText(url)
      setCopied(success)
      notify(success ? '청첩장 링크를 복사했어요' : '주소를 직접 복사해 주세요', success ? 'success' : 'error')
    } finally {
      working.current = false
      setPending(false)
    }
  }

  function shareOnKakao() {
    if (!kakaoShare.data || !kakaoAddress.isSuccess || kakaoPreparing) return
    try {
      const result = kakaoShare.data.Share.sendScrap({ requestUrl: kakaoAddress.data })
      void Promise.resolve(result).catch(() => notify('카카오톡 공유에 실패했어요', 'error'))
    } catch {
      notify('카카오톡 공유에 실패했어요', 'error')
    }
  }

  return <div className="dashboard-page page-content">
    {heading}
    {bodyLoading && <LoadingIndicator className="dashboard-loading" label="청첩장을 불러오고 있어요" />}
    {query.isError ? <IllustratedEmptyState className="dashboard-empty" headingLevel={2} art={<CircleAlert aria-hidden="true" />} title="청첩장을 불러오지 못했어요" action={<Button variant="secondary" onClick={() => void query.refetch()}>다시 시도</Button>} /> : query.isSuccess && <div className="dashboard-body" ref={dashboardRef} hidden={bodyLoading}>
      {invitations.length > 0 && <div className="dashboard-controls">
        <div className="dashboard-filter-scroll" role="group" aria-label="청첩장 상태 필터">{([['all', '전체'], ['DRAFT', '작성 중'], ['PUBLISHED', '공개 중']] as const).map(([value, label]) => <button type="button" key={value} className={'chip ' + (filter === value ? 'active' : '')} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div>
        <ListSortToggle label={sort === 'latest' ? '최신순' : '제목순'} nextLabel={sort === 'latest' ? '제목순' : '최신순'} onToggle={() => setSort(previous => previous === 'latest' ? 'title' : 'latest')} />
      </div>}
      {visible.length === 0 ? <IllustratedEmptyState
        className="dashboard-empty"
        headingLevel={2}
        art={<CircleAlert aria-hidden="true" />}
        title={emptyTitleByFilter[filter]}
        description={filter === 'all' ? '마음에 드는 디자인을 골라 청첩장을 만들어 보세요' : undefined}
        action={invitations.length > 0 ? <Button variant="secondary" onClick={() => setFilter('all')}>전체 청첩장 보기</Button> : undefined}
      /> : <InvitationCarousel key={`${filter}:${sort}`} invitations={visible} ownerId={user.id} listUpdatedAt={query.dataUpdatedAt} images={images.ready} onQr={invitation => openInvitationOverlay('qr', invitation)} onMenu={invitation => openInvitationOverlay('menu', invitation)} />}
    </div>}

    <BottomSheet open={overlayOpen && menuInvitation !== null} onOpenChange={value => { if (!value) dismiss() }} onOpenChangeComplete={value => { if (!value) finishClosing('menu') }} title="청첩장 관리">
      {menuInvitation && <div className="account-menu-list invitation-management-menu" aria-busy={pending || undefined}>
        <Link className="action-feedback" to={`/invitations/${encodeURIComponent(menuInvitation.id)}/responses`} onClick={event => { if (working.current) event.preventDefault() }} aria-disabled={pending || undefined} tabIndex={pending ? -1 : undefined}><Users size={19} /><span>참석 응답 관리</span><ChevronRight size={17} /></Link>
        <Link className="action-feedback" to={`/invitations/${encodeURIComponent(menuInvitation.id)}/guestbook`} onClick={event => { if (working.current) event.preventDefault() }} aria-disabled={pending || undefined} tabIndex={pending ? -1 : undefined}><MessageSquare size={19} /><span>방명록 관리</span><ChevronRight size={17} /></Link>
        {menuInvitation.status === 'PUBLISHED' && <>
          <button type="button" className="action-feedback" disabled={pending} onClick={() => void actOnInvitation('view')}><ExternalLink size={19} /><span>공개된 청첩장 보기</span><ChevronRight size={17} /></button>
          <button type="button" className="action-feedback" disabled={pending} onClick={() => void actOnInvitation('share')}><LinkIcon size={19} /><span>공유하기</span><ChevronRight size={17} /></button>
        </>}
        <button type="button" className="action-feedback" disabled={pending} onClick={() => void actOnInvitation('publish')}>{menuInvitation.status === 'PUBLISHED' ? <RotateCw size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}<span>{menuInvitation.status === 'PUBLISHED' ? '최신 내용 반영하기' : '공개하기'}</span><ChevronRight size={17} /></button>
        {menuInvitation.status === 'PUBLISHED' && <button type="button" className="action-feedback" disabled={pending} onClick={() => void actOnInvitation('unpublish')}><EyeOff size={19} /><span>비공개로 전환하기</span><ChevronRight size={17} /></button>}
        <button type="button" className="account-menu-danger action-feedback" disabled={pending} onClick={() => transitionTo({ action: 'delete', invitation: menuInvitation })}><Trash2 size={19} /><span>청첩장 삭제하기</span><ChevronRight size={17} /></button>
      </div>}
    </BottomSheet>

    <ModalPopup
      open={overlayOpen && deleteInvitation !== null}
      onOpenChange={value => { if (!value) dismiss() }}
      onOpenChangeComplete={value => { if (!value) finishClosing('delete') }}
      title="청첩장을 삭제할까요?"
      description={'작성본과 공개본, 업로드한 사진이 삭제돼요.\n삭제하면 되돌릴 수 없어요.'}
      footer={deleteInvitation && <div className="account-confirm-actions">
        <Button type="button" variant="secondary" onClick={dismiss} disabled={pending}>취소</Button>
        <Button type="button" variant="destructive" onClick={() => void actOnInvitation('delete')} disabled={pending} aria-busy={pending || undefined}>{pending ? '삭제 중…' : '삭제하기'}</Button>
      </div>}
    />

    <ModalPopup
      open={overlayOpen && qrInvitation !== null}
      onOpenChange={value => { if (!value) dismiss() }}
      onOpenChangeComplete={value => { if (!value) finishClosing('qr') }}
      title={qrNeedsPublication ? '청첩장을 먼저 공개해 주세요' : '청첩장 QR 코드'}
      description={qrNeedsPublication ? '공개 중인 청첩장만 QR 코드로 공유할 수 있어요.' : undefined}
      className={qrNeedsPublication ? undefined : "dashboard-qr-popup"}
      hideTitle={!qrNeedsPublication}
      showCloseButton={!qrNeedsPublication}
      footer={qrNeedsPublication ? <Button type="button" variant="secondary" onClick={dismiss}>닫기</Button> : undefined}
    >
      {qrInvitation && !qrNeedsPublication && <div className="dashboard-qr-content">
        {qrAddress.isFetching ? <div role="status" aria-label="QR 코드를 불러오는 중"><LoadingSpinner /></div>
          : qrAddress.isSuccess && qrAddress.data ? <>
            <InvitationHeartQr url={qrAddress.data} />
            <p className="dashboard-qr-caption">QR 코드를 스캔해 주세요</p>
          </>
          : qrAddress.isError ? <><p role="alert">QR 코드를 불러오지 못했어요.</p><Button type="button" variant="secondary" onClick={() => void qrAddress.refetch()}>다시 시도</Button></>
          : <div role="status" aria-label="QR 코드를 불러오는 중"><LoadingSpinner /></div>}
      </div>}
    </ModalPopup>

    <ModalPopup
      className="dashboard-share-modal"
      open={overlayOpen && sharing}
      onOpenChange={value => { if (!value) dismiss() }}
      onOpenChangeComplete={value => { if (!value) finishClosing('share') }}
      title="청첩장 공유하기"
      description={localShareOrigin
        ? '카카오톡 공유는 외부에서 열 수 있는 주소에서 사용할 수 있어요.'
        : kakaoShareKey && !kakaoShare.isError && !kakaoAddress.isError
          ? '공유 방법을 선택해 주세요.'
          : '카카오톡 공유를 사용할 수 없어요. 링크를 복사해 공유해 주세요.'}
      footer={sharing && <>
        <Button type="button" variant="ghost" className="dashboard-share-action dashboard-share-kakao" disabled={localShareOrigin || !kakaoShare.data || !kakaoAddress.isSuccess || kakaoPreparing || pending} aria-busy={kakaoPreparing} onClick={shareOnKakao}>
          <span className="dashboard-share-icon">
            <MessageCircle fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </span>
          <span>카카오톡</span>
        </Button>
        <Button type="button" variant="ghost" className="dashboard-share-action dashboard-share-link" disabled={pending} aria-busy={pending} onClick={() => void copyLink(overlay.url)}>
          <span className="dashboard-share-icon">
            {pending ? <LoadingSpinner /> : copied ? <Check aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
          </span>
          <span>{copied ? '복사했어요' : '링크복사'}</span>
        </Button>
      </>}
    >
      <Button type="button" variant="ghost" size="icon" className="dashboard-share-close" aria-label="공유 창 닫기" onClick={dismiss} disabled={pending}><X size={24} /></Button>
    </ModalPopup>
  </div>
}
