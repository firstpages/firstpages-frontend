import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Photo } from '@/features/invitations/types'
import { cssTimingFunction, parseCssDuration } from '@/lib/motion-easing'
import { galleryReleaseIndex } from './gallery-motion'
import { InvitationPhoto } from './InvitationPhoto'
import './invitation-gallery.css'

type Drag = {
  pointerId: number; x: number; y: number; lastX: number; left: number; index: number; moved: boolean
  samples: { left: number; time: number }[]
}

function photoOffsets(viewport: HTMLDivElement) {
  const slides = [...viewport.children] as HTMLElement[]
  const origin = slides[0]?.offsetLeft ?? 0
  return slides.map(slide => slide.offsetLeft - origin)
}

function nearestPhoto(viewport: HTMLDivElement) {
  const offsets = photoOffsets(viewport)
  return offsets.reduce((nearest, offset, index) => Math.abs(offset - viewport.scrollLeft) < Math.abs(offsets[nearest] - viewport.scrollLeft) ? index : nearest, 0)
}

export function InvitationGallery({ photos, mode, onPhotoOpen }: {
  photos: Photo[]
  mode: 'public' | 'preview' | 'sample'
  onPhotoOpen: (photo: Photo) => void
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState({ id: photos[0]?.id, index: 0 })
  const byId = photos.findIndex(photo => photo.id === selection.id)
  const index = byId >= 0 ? byId : Math.max(0, Math.min(selection.index, photos.length - 1))
  const current = useRef({ index, photos })
  const drag = useRef<Drag | null>(null)
  const dragFrame = useRef(0)
  const motionFrame = useRef(0)
  const motionTarget = useRef<number | null>(null)
  const suppressClickUntil = useRef(0)
  const helpId = useId()
  const photoIds = photos.map(photo => photo.id).join('|')
  useLayoutEffect(() => { current.current = { index, photos } }, [index, photos])

  const cancelMotion = useCallback(() => {
    cancelAnimationFrame(motionFrame.current)
    motionFrame.current = 0
    motionTarget.current = null
  }, [])

  const goTo = useCallback((target: number, smooth = true) => {
    const element = viewport.current
    if (!element?.children.length) return
    cancelMotion()
    const offsets = photoOffsets(element)
    const clamped = Math.max(0, Math.min(target, offsets.length - 1))
    // Keep native snap disabled until the entire motion reaches its resting photo.
    element.classList.add('is-controlled')
    const initial = element.scrollLeft
    const left = offsets[clamped]
    element.scrollTo({ left: initial, behavior: 'instant' })
    const complete = () => {
      element.scrollTo({ left, behavior: 'instant' })
      element.classList.remove('is-controlled')
      motionFrame.current = 0
      motionTarget.current = null
    }
    const style = getComputedStyle(element)
    const duration = parseCssDuration(style.getPropertyValue('--gallery-swipe-duration'), 320)
    if (!smooth || duration === 0 || Math.abs(left - initial) < .5 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { complete(); return }
    const easing = cssTimingFunction(style.getPropertyValue('--gallery-swipe-easing'))
    const started = performance.now()
    motionTarget.current = clamped
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - started) / duration))
      element.scrollTo({ left: initial + (left - initial) * easing(progress), behavior: 'instant' })
      if (progress === 1) complete()
      else motionFrame.current = requestAnimationFrame(step)
    }
    motionFrame.current = requestAnimationFrame(step)
  }, [cancelMotion])

  const finishDrag = useCallback((event: { pointerId: number; type: string }) => {
    const value = drag.current
    const element = viewport.current
    if (!value || !element || value.pointerId !== event.pointerId) return
    drag.current = null
    cancelAnimationFrame(dragFrame.current)
    dragFrame.current = 0
    element.classList.remove('is-dragging')
    if (element.hasPointerCapture(value.pointerId)) element.releasePointerCapture(value.pointerId)
    if (!value.moved) { goTo(nearestPhoto(element)); return }
    suppressClickUntil.current = performance.now() + 350
    // Flush the last drag sample before starting the release, with no snap in between.
    element.scrollTo({ left: value.left - (value.lastX - value.x), behavior: 'instant' })
    const first = value.samples[0]
    const last = value.samples.at(-1)!
    const velocity = performance.now() - last.time < 100 && last.time > first.time ? (last.left - first.left) / (last.time - first.time) : 0
    const next = event.type === 'pointerup' ? galleryReleaseIndex(photoOffsets(element), value.index, value.left, element.scrollLeft, velocity) : nearestPhoto(element)
    goTo(next)
  }, [goTo])

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    let frame = 0
    const measure = () => {
      const next = nearestPhoto(element)
      const id = current.current.photos[next]?.id
      setSelection(previous => previous.id === id && previous.index === next ? previous : { id, index: next })
    }
    const align = () => {
      const pointerId = drag.current?.pointerId
      drag.current = null
      cancelAnimationFrame(dragFrame.current)
      dragFrame.current = 0
      element.classList.remove('is-dragging')
      if (pointerId !== undefined && element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId)
      goTo(current.current.index, false)
      measure()
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; measure() }) }
    const onBlur = () => { if (drag.current) finishDrag({ pointerId: drag.current.pointerId, type: 'pointercancel' }) }
    const resize = new ResizeObserver(align)
    resize.observe(element)
    frame = requestAnimationFrame(() => { frame = 0; align() })
    element.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('pointercancel', finishDrag)
    window.addEventListener('blur', onBlur)
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(dragFrame.current)
      dragFrame.current = 0
      drag.current = null
      cancelMotion()
      element.classList.remove('is-controlled', 'is-dragging')
      resize.disconnect()
      element.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('pointercancel', finishDrag)
      window.removeEventListener('blur', onBlur)
    }
  }, [photoIds, goTo, finishDrag, cancelMotion])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    suppressClickUntil.current = 0
    const element = event.currentTarget
    if (event.pointerType !== 'mouse') { cancelMotion(); element.classList.remove('is-controlled'); return }
    if (photos.length < 2 || event.button !== 0 || drag.current) return
    element.classList.add('is-controlled')
    cancelMotion()
    element.scrollTo({ left: element.scrollLeft, behavior: 'instant' })
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, left: element.scrollLeft, index: nearestPhoto(element), moved: false, samples: [{ left: element.scrollLeft, time: performance.now() }] }
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const value = drag.current
    if (!value || value.pointerId !== event.pointerId) return
    const dx = event.clientX - value.x
    if (!value.moved) {
      if (Math.abs(dx) < 6) return
      if (Math.abs(event.clientY - value.y) > Math.abs(dx)) { drag.current = null; goTo(nearestPhoto(event.currentTarget)); return }
      value.moved = true
      event.currentTarget.focus({ preventScroll: true })
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.classList.add('is-dragging')
    }
    event.preventDefault()
    value.lastX = event.clientX
    const time = performance.now()
    const left = Math.max(0, Math.min(event.currentTarget.scrollWidth - event.currentTarget.clientWidth, value.left - dx))
    value.samples.push({ left, time })
    while (value.samples.length > 2 && value.samples[1].time < time - 80) value.samples.shift()
    if (!dragFrame.current) dragFrame.current = requestAnimationFrame(() => {
      dragFrame.current = 0
      const active = drag.current
      if (active && viewport.current) viewport.current.scrollTo({ left: active.left - (active.lastX - active.x), behavior: 'instant' })
    })
  }

  return photos.length > 0 ? <div className="inv-gallery-carousel" role="region" aria-label="우리의 순간들" aria-roledescription="캐러셀">
    <span id={helpId} className="sr-only">사진을 좌우로 밀거나 방향키로 넘길 수 있어요. 사진을 누르면 크게 볼 수 있어요.</span>
    <div ref={viewport} className="inv-gallery inv-gallery-track" tabIndex={0} aria-label="갤러리 사진" aria-describedby={helpId}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
      onWheel={() => { if (motionFrame.current) { cancelMotion(); viewport.current?.classList.remove('is-controlled') } }}
      onDragStartCapture={event => event.preventDefault()}
      onClickCapture={event => { if (performance.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation() } }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || drag.current?.moved) return
        const start = motionTarget.current ?? index
        const target = event.key === 'ArrowLeft' ? start - 1 : event.key === 'ArrowRight' ? start + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? photos.length - 1 : null
        if (target !== null) { event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); goTo(target) }
        else if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onPhotoOpen(photos[index]) }
      }}>
      {photos.map((photo, item) => <button type="button" className="inv-gallery-slide" key={photo.id} tabIndex={item === index ? 0 : -1} aria-hidden={item !== index || undefined} aria-label={`웨딩 사진 ${item + 1} 확대하기`} onClick={() => onPhotoOpen(photo)}>
        <InvitationPhoto photo={photo} alt={`두 사람의 웨딩 사진 ${item + 1}`} loading="lazy" />
        {photo.status !== 'ready' && mode === 'preview' && <span className="inv-gallery-status">{photo.status === 'error' ? '처리 실패' : '처리 중'}</span>}
      </button>)}
    </div>
    {photos.length > 1 && <><div className="inv-gallery-dots" aria-hidden="true">{photos.map((photo, item) => <span key={photo.id} className="inv-gallery-dot" data-current={item === index ? '' : undefined} />)}</div><span className="sr-only" aria-live="polite" aria-atomic="true">{photos.length}장 중 {index + 1}번째 사진</span></>}
  </div> : null
}
