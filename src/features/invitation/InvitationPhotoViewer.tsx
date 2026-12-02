import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { ChevronLeft, ChevronRight, ImageOff, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingIndicator } from '@/components/ui/loading-spinner'
import { useOverlayPresentation } from '@/components/ui/use-overlay-presentation'
import type { Photo } from '@/features/invitations/types'
import { sampleImageSources } from '@/features/templates/sample-image-sources'
import { clampPhotoView, fitViewerPhoto, MAX_VIEWER_ZOOM, originalPhotoView, zoomPhotoView, type PhotoView, type ViewerPoint, type ViewerSize } from './photo-viewer-geometry'
import './invitation-photo-viewer.css'

interface Props {
  photos: Photo[]
  photoId: string | null
  session: string
  onClose: () => void
  launcher: RefObject<HTMLElement | null>
}

export function InvitationPhotoViewer({ photos, photoId, session, onClose, launcher }: Props) {
  const popup = useRef<HTMLDivElement>(null)
  const open = !!photoId && photos.some(photo => photo.id === photoId)
  const children = useMemo(() => open && photoId ? <PhotoViewerContent key={session} photos={photos} initialId={photoId} onClose={onClose} /> : null, [open, photoId, session, photos, onClose])
  const presentation = useOverlayPresentation(open, {
    title: '우리의 순간들',
    children,
  })

  return <Dialog.Root open={open} onOpenChange={next => { if (!next) onClose() }} disablePointerDismissal>
    <Dialog.Portal>
      <Dialog.Backdrop className="photo-viewer-backdrop" />
      <Dialog.Popup ref={popup} className="photo-viewer" initialFocus={() => popup.current?.querySelector('button') ?? popup.current} finalFocus={() => launcher.current?.isConnected ? launcher.current : true}>
        <Dialog.Title className="sr-only">{presentation.title}</Dialog.Title>
        <Dialog.Description className="sr-only">좌우로 넘겨 사진을 볼 수 있어요. 두 손가락이나 확대 버튼으로 확대할 수 있어요.</Dialog.Description>
        {presentation.children}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}

type PhotoDirection = 'previous' | 'next'

function PhotoViewerContent({ photos, initialId, onClose }: { photos: Photo[]; initialId: string; onClose: () => void }) {
  const content = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const [selection, setSelection] = useState<{ id: string; index: number; direction?: PhotoDirection }>({ id: initialId, index: Math.max(0, photos.findIndex(photo => photo.id === initialId)) })
  const found = photos.findIndex(photo => photo.id === selection.id)
  const index = found >= 0 ? found : Math.max(0, Math.min(selection.index, photos.length - 1))
  const photo = photos[index]
  const previousUrl = photos[index - 1]?.url
  const nextUrl = photos[index + 1]?.url
  useEffect(() => {
    for (const url of [previousUrl, nextUrl]) {
      const sources = sampleImageSources(url)
      if (!sources) continue
      const image = new Image()
      image.fetchPriority = 'low'
      image.sizes = sources.sizes
      image.srcset = sources.srcSet
    }
  }, [previousUrl, nextUrl])
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    const label = pendingFocus.current
    pendingFocus.current = null
    const buttons = [...(content.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const target = buttons.find(button => button.getAttribute('aria-label') === label && !button.disabled) ?? buttons[0]
    target?.focus({ preventScroll: true })
  }, [index])
  const move = (target: number) => {
    const next = Math.max(0, Math.min(target, photos.length - 1))
    if (next === index || !photos[next]) return
    if (document.activeElement instanceof HTMLButtonElement && content.current?.contains(document.activeElement)) pendingFocus.current = document.activeElement.getAttribute('aria-label')
    setSelection({ id: photos[next].id, index: next, direction: next > index ? 'next' : 'previous' })
  }

  return <div ref={content} className="photo-viewer-content" onKeyDown={event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.key === 'ArrowLeft' ? index - 1 : event.key === 'ArrowRight' ? index + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? photos.length - 1 : null
    if (target !== null) { event.preventDefault(); move(target) }
  }}>
    <header className="photo-viewer-header">
      <Button variant="ghost" size="icon" aria-label="사진 보기 닫기" onClick={onClose}><X /></Button>
    </header>
    {photo && <PhotoViewerCanvas key={`${photo.id}:${photo.url}`} photo={photo} index={index} direction={selection.direction} count={photos.length} onMove={move} />}
  </div>
}

type PanGesture = { kind: 'pan'; start: ViewerPoint; view: PhotoView; swipe: boolean; time: number }
type PinchGesture = { kind: 'pinch'; center: ViewerPoint; distance: number; view: PhotoView }
const distance = (a: ViewerPoint, b: ViewerPoint) => Math.hypot(a.x - b.x, a.y - b.y)
const midpoint = (a: ViewerPoint, b: ViewerPoint) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

function PhotoViewerCanvas({ photo, index, direction, count, onMove }: { photo: Photo; index: number; direction?: PhotoDirection; count: number; onMove: (index: number) => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const imageSize = useRef<ViewerSize>({ width: 0, height: 0 })
  const frameSize = useRef<ViewerSize>({ width: 0, height: 0 })
  const [frame, setFrame] = useState<ViewerSize>({ width: 0, height: 0 })
  const [image, setImage] = useState<ViewerSize>({ width: 0, height: 0 })
  const [failed, setFailed] = useState(false)
  const [useOriginal, setUseOriginal] = useState(false)
  const [view, setView] = useState<PhotoView>(originalPhotoView)
  const currentView = useRef(view)
  const pointers = useRef(new Map<number, ViewerPoint>())
  const gesture = useRef<PanGesture | PinchGesture | null>(null)
  const lastTap = useRef<{ time: number; point: ViewerPoint } | null>(null)
  const lastTouch = useRef(-Infinity)
  const helpId = useId()
  const fit = fitViewerPhoto(image, frame)
  const imageSources = useOriginal ? undefined : sampleImageSources(photo.url)

  function update(next: PhotoView) {
    const bounded = clampPhotoView(next, imageSize.current, frameSize.current)
    currentView.current = bounded
    setView(bounded)
  }

  function zoom(scale: number, point: ViewerPoint = { x: 0, y: 0 }) {
    update(zoomPhotoView(currentView.current, scale, point, imageSize.current, frameSize.current))
  }

  function point(clientX: number, clientY: number): ViewerPoint {
    const rect = stage.current!.getBoundingClientRect()
    return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
  }

  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const size = { width: entry.contentRect.width, height: entry.contentRect.height }
      frameSize.current = size
      setFrame(size)
      const bounded = clampPhotoView(currentView.current, imageSize.current, size)
      currentView.current = bounded
      setView(bounded)
      pointers.current.clear()
      gesture.current = null
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      if (!imageSize.current.width) return
      const rect = element.getBoundingClientRect()
      const next = zoomPhotoView(currentView.current, currentView.current.scale * Math.exp(-event.deltaY * .002), { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 }, imageSize.current, frameSize.current)
      currentView.current = next
      setView(next)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.pointerType === 'touch') lastTouch.current = performance.now()
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const next = point(event.clientX, event.clientY)
    pointers.current.set(event.pointerId, next)
    const points = [...pointers.current.values()]
    if (points.length === 1) gesture.current = { kind: 'pan', start: next, view: currentView.current, swipe: currentView.current.scale === 1, time: performance.now() }
    else {
      lastTap.current = null
      gesture.current = { kind: 'pinch', center: midpoint(points[0], points[1]), distance: Math.max(1, distance(points[0], points[1])), view: currentView.current }
    }
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId) || !gesture.current) return
    const next = point(event.clientX, event.clientY)
    pointers.current.set(event.pointerId, next)
    const start = gesture.current
    if (start.kind === 'pinch') {
      if (failed || !imageSize.current.width) return
      const points = [...pointers.current.values()]
      if (points.length < 2) return
      const center = midpoint(points[0], points[1])
      const scale = Math.max(1, Math.min(MAX_VIEWER_ZOOM, start.view.scale * distance(points[0], points[1]) / start.distance))
      const ratio = scale / start.view.scale
      update({ scale, x: center.x - (start.center.x - start.view.x) * ratio, y: center.y - (start.center.y - start.view.y) * ratio })
    } else if (start.view.scale > 1) update({ ...start.view, x: start.view.x + next.x - start.start.x, y: start.view.y + next.y - start.start.y })
  }

  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.delete(event.pointerId)
    const start = gesture.current
    const next = point(event.clientX, event.clientY)
    if (event.type === 'pointerup' && start?.kind === 'pan' && pointers.current.size === 0) {
      const dx = next.x - start.start.x, dy = next.y - start.start.y
      if (start.swipe && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) { lastTap.current = null; onMove(index + (dx < 0 ? 1 : -1)) }
      else if (!failed && imageSize.current.width && event.pointerType === 'touch' && distance(next, start.start) < 8 && performance.now() - start.time < 300) {
        const previous = lastTap.current
        if (previous && performance.now() - previous.time < 300 && distance(previous.point, next) < 32) {
          zoom(currentView.current.scale > 1 ? 1 : 2, next)
          lastTap.current = null
        } else lastTap.current = { time: performance.now(), point: next }
      }
    }
    const remaining = [...pointers.current.values()][0]
    gesture.current = remaining ? { kind: 'pan', start: remaining, view: currentView.current, swipe: false, time: performance.now() } : null
  }

  return <>
    <div ref={stage} className="photo-viewer-stage" data-zoomed={view.scale > 1 ? '' : undefined} aria-describedby={helpId}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
      onDoubleClick={event => { if (!failed && image.width && performance.now() - lastTouch.current > 500) zoom(currentView.current.scale > 1 ? 1 : 2, point(event.clientX, event.clientY)) }}
      onDragStart={event => event.preventDefault()}>
      {failed || !photo.url ? <div className="photo-viewer-error" role="status"><ImageOff size={32} /><p>사진을 불러오지 못했어요.</p></div> : <>
        {!image.width && <LoadingIndicator className="photo-viewer-loading" label="사진을 불러오고 있어요" />}
        <img data-enter-from={fit.width ? direction : undefined} {...imageSources} src={photo.url} alt={`두 사람의 웨딩 사진 ${index + 1}`} draggable={false} onLoad={event => {
          const size = { width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }
          imageSize.current = size
          setImage(size)
        }} onError={() => {
          if (imageSources) setUseOriginal(true)
          else setFailed(true)
        }} style={{ width: fit.width || undefined, height: fit.height || undefined, visibility: image.width ? 'visible' : 'hidden', transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.scale})` }} />
      </>}
    </div>
    <div className="photo-viewer-dots" aria-hidden="true">{Array.from({ length: count }, (_, item) =>
      <span key={item} data-current={item === index ? '' : undefined} />,
    )}</div>
    <footer className="photo-viewer-toolbar">
      {count > 1 && <Button className="photo-viewer-previous" variant="ghost" size="icon" aria-label="이전 사진" disabled={index === 0} onClick={() => onMove(index - 1)}><ChevronLeft /></Button>}
      <div className="photo-viewer-zoom">
        <Button variant="ghost" size="icon" aria-label="사진 축소" disabled={failed || !image.width || view.scale <= 1} onClick={() => zoom(view.scale / 1.5)}><Minus /></Button>
        <span className="photo-viewer-scale" aria-label={`확대 비율 ${Math.round(view.scale * 100)}퍼센트`}>{Math.round(view.scale * 100)}%</span>
        <Button variant="ghost" size="icon" aria-label="사진 확대" disabled={failed || !image.width || view.scale >= MAX_VIEWER_ZOOM} onClick={() => zoom(view.scale * 1.5)}><Plus /></Button>
        <Button variant="ghost" size="icon" aria-label="원래 크기로" disabled={failed || view.scale === 1} onClick={() => update(originalPhotoView)}><RotateCcw /></Button>
      </div>
      {count > 1 && <Button className="photo-viewer-next" variant="ghost" size="icon" aria-label="다음 사진" disabled={index === count - 1} onClick={() => onMove(index + 1)}><ChevronRight /></Button>}
      <p id={helpId} className="sr-only">기본 크기에서 좌우로 밀면 사진이 바뀌어요. 확대 후에는 드래그로 사진을 이동할 수 있어요.</p>
    </footer>
    <span className="sr-only" role="status">{count}장 중 {index + 1}번째 사진</span>
  </>
}
