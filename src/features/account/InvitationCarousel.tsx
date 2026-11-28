import { ChevronLeft, ChevronRight, Ellipsis, QrCode } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { invitationsApi, type InvitationSummary } from '@/features/invitations/api'
import type { Photo } from '@/features/invitations/types'
import { getInvitationDisplayTitle } from '@/features/invitations/management-title'
import { InvitationEnvelope } from './InvitationEnvelope'
import { invitationUpdatedDate } from './helpers'
import './invitation-carousel.css'

const statusLabels = { DRAFT: '작성 중', PUBLISHED: '공개 중' }
type MouseDrag = { pointerId: number; x: number; y: number; scrollLeft: number; moved: boolean }

function nearestSlide(viewport: HTMLDivElement) {
  const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2
  let closestIndex = 0
  let closestDistance = Infinity
  viewport.querySelectorAll<HTMLElement>('[data-invitation-slide]').forEach((slide, index) => {
    const rect = slide.getBoundingClientRect()
    const distance = Math.abs(rect.left + rect.width / 2 - center)
    if (distance < closestDistance) { closestDistance = distance; closestIndex = index }
  })
  return closestIndex
}

export function InvitationCarousel({ invitations, ownerId, listUpdatedAt, covers, coversLoading, onQr, onMenu }: {
  invitations: InvitationSummary[]
  ownerId: string
  listUpdatedAt: number
  covers?: ReadonlyMap<string, Photo>
  coversLoading: boolean
  onQr: (invitation: InvitationSummary) => void
  onMenu: (invitation: InvitationSummary) => void
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const activeIndexRef = useRef(0)
  const dragRef = useRef<MouseDrag | null>(null)
  const suppressClickUntil = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragging, setDragging] = useState(false)
  const currentIndex = Math.min(activeIndex, invitations.length - 1)

  const scrollToSlide = useCallback((index: number, smooth = true) => {
    const viewport = viewportRef.current
    const slides = viewport?.querySelectorAll<HTMLElement>('[data-invitation-slide]')
    if (!viewport || !slides?.length) return
    const slide = slides[Math.max(0, Math.min(index, slides.length - 1))]
    const rect = slide.getBoundingClientRect()
    const left = viewport.scrollLeft + rect.left + rect.width / 2 - viewport.getBoundingClientRect().left - viewport.clientWidth / 2
    viewport.scrollTo({ left, behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    let frame = 0
    const measure = () => {
      const closestIndex = nearestSlide(viewport)
      activeIndexRef.current = closestIndex
      setActiveIndex(closestIndex)
    }
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure) }
    const align = () => { scrollToSlide(Math.min(activeIndexRef.current, invitations.length - 1), false); measure() }
    const observer = new ResizeObserver(align)
    observer.observe(viewport)
    frame = requestAnimationFrame(align)
    viewport.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); observer.disconnect(); viewport.removeEventListener('scroll', onScroll) }
  }, [invitations.length, scrollToSlide])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || (event.target as HTMLElement).closest('button')) return
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, scrollLeft: event.currentTarget.scrollLeft, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (!(event.buttons & 1)) { dragRef.current = null; setDragging(false); return }
    const delta = event.clientX - drag.x
    if (!drag.moved) {
      if (Math.abs(delta) < 6) return
      if (Math.abs(event.clientY - drag.y) > Math.abs(delta)) { dragRef.current = null; return }
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.classList.add('is-dragging')
      setDragging(true)
    }
    event.preventDefault()
    event.currentTarget.scrollLeft = drag.scrollLeft - delta
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (!drag.moved) return
    suppressClickUntil.current = performance.now() + 350
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    setDragging(false)
    requestAnimationFrame(() => { if (viewportRef.current) scrollToSlide(nearestSlide(viewportRef.current)) })
  }

  return <section className="invitation-carousel" aria-label="저장한 청첩장" aria-roledescription="캐러셀">
    <span className="sr-only" role="status">{coversLoading ? '커버 사진을 불러오고 있어요' : ''}</span>
    <div
      ref={viewportRef}
      className={`invitation-carousel-viewport${dragging ? ' is-dragging' : ''}`}
      tabIndex={0}
      aria-label="청첩장 목록. 좌우로 밀거나 방향키로 이동할 수 있어요."
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
        const next = event.key === 'ArrowLeft' ? currentIndex - 1 : event.key === 'ArrowRight' ? currentIndex + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? invitations.length - 1 : null
        if (next !== null) { event.preventDefault(); scrollToSlide(next) }
      }}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onDragStartCapture={(event) => event.preventDefault()}
      onClickCapture={(event) => {
        if (performance.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation() }
      }}
    >
      {invitations.map((invitation, index) => {
        const title = getInvitationDisplayTitle(invitation.managementTitle)
        const isCurrent = index === currentIndex
        return <article
          key={invitation.id}
          data-invitation-slide
          className={`invitation-carousel-slide${isCurrent ? ' is-current' : ''}`}
          aria-roledescription="슬라이드"
          aria-label={`${index + 1} / ${invitations.length}`}
          onFocusCapture={() => scrollToSlide(index)}
        >
          <InvitationEnvelope invitationId={invitation.id} photo={invitation.coverPhoto} displayedPhoto={covers?.get(invitation.id)} coversLoading={coversLoading} showCoverSpinner={isCurrent} />
          <div className="invitation-carousel-details">
            <div className="invitation-carousel-status">
              <span data-status={invitation.status}>{statusLabels[invitation.status]}</span>
              <span>{invitation.templateName}</span>
              <div className="invitation-carousel-actions">
                <button type="button" className="icon-button icon-button-small-icon" aria-label={`${title} QR 코드`} aria-haspopup="dialog" onClick={() => onQr(invitation)}><QrCode /></button>
                <button type="button" className="icon-button icon-button-small-icon dashboard-more" aria-label={`${title} 관리 메뉴`} aria-haspopup="dialog" onClick={() => onMenu(invitation)}><Ellipsis /></button>
              </div>
            </div>
            <div className="invitation-carousel-heading"><h2><Link draggable={false} to={`/editor/${invitation.id}`} aria-label={`${title} 편집하기`} title={title}><span>{title}</span></Link></h2></div>
            <InvitationUpdatedAt invitation={invitation} ownerId={ownerId} listUpdatedAt={listUpdatedAt} active={isCurrent} />
          </div>
        </article>
      })}
    </div>
    <div className="invitation-carousel-controls">
      {invitations.length > 1 && <button type="button" className="icon-button" aria-label="이전 청첩장" disabled={currentIndex === 0} onClick={() => scrollToSlide(currentIndex - 1)}><ChevronLeft /></button>}
      <p className="invitation-carousel-position" aria-live="polite" aria-atomic="true"><strong>{currentIndex + 1}</strong><span aria-hidden="true">/</span><span>{invitations.length}</span><span className="sr-only">번째 청첩장</span></p>
      {invitations.length > 1 && <button type="button" className="icon-button" aria-label="다음 청첩장" disabled={currentIndex === invitations.length - 1} onClick={() => scrollToSlide(currentIndex + 1)}><ChevronRight /></button>}
    </div>
  </section>
}



function InvitationUpdatedAt({ invitation, ownerId, listUpdatedAt, active }: {
  invitation: InvitationSummary
  ownerId: string
  listUpdatedAt: number
  active: boolean
}) {
  const detail = useQuery({
    queryKey: ['invitation-card-updated-at', ownerId, invitation.id, listUpdatedAt],
    queryFn: async ({ signal }) => (await invitationsApi.getDetail(invitation.id, ownerId, signal)).updatedAt,
    enabled: active && !invitation.updatedAt,
    retry: false,
    staleTime: Infinity,
  })
  const updatedAt = invitation.updatedAt || detail.data
  const label = updatedAt && invitationUpdatedDate(updatedAt)
  return <p>{label
    ? <>마지막 수정 <time dateTime={updatedAt}>{label}</time></>
    : active && <>{detail.isFetching ? '마지막 수정 날짜 불러오는 중' : '마지막 수정 날짜 확인 불가'}</>}</p>
}
