import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Photo } from '@/features/invitations/types'
import { panPhotoCrop, photoCropGeometry, zoomPhotoCrop, type ImageSize, type PhotoCrop } from '@/features/invitations/photo-crop'
import { isTemplateSampleImage } from '@/features/templates/sample-images'
import './photo-cropper.css'

export function PhotoCropper({ photo, aspectRatio, onChange, onReady }: {
  photo: Photo
  aspectRatio: number
  onChange: (crop: PhotoCrop) => void
  onReady: (url: string, ready: boolean) => void
}) {
  const stage = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<ImageSize>({ width: 0, height: 0 })
  const [image, setImage] = useState<ImageSize | null>(null)
  const [failed, setFailed] = useState(false)
  const points = useRef(new Map<number, { x: number; y: number }>())
  const helpId = useId()
  const isSample = isTemplateSampleImage(photo.url)
  const unavailable = !photo.url || failed
  const width = Math.max(1, Math.min(size.width - 32, (size.height - 32) * aspectRatio))
  const frame = { width, height: width / aspectRatio }
  const origin = { x: (size.width - frame.width) / 2, y: (size.height - frame.height) / 2 }
  const geometry = image ? photoCropGeometry(image, frame, photo) : null
  const current = useRef({ photo, frame, origin, image, isSample, onChange })
  const updateCrop = useCallback((crop: PhotoCrop) => {
    const value = current.current
    // A pinch emits one move per finger before React commits the render.
    current.current = { ...value, photo: { ...value.photo, ...crop } }
    value.onChange(crop)
  }, [])
  useLayoutEffect(() => { current.current = { photo, frame, origin, image, isSample, onChange } })
  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      const value = current.current
      if (!value.image || value.isSample) return
      event.preventDefault()
      const bounds = element.getBoundingClientRect()
      updateCrop(zoomPhotoCrop(value.photo, value.image, value.frame, value.photo.zoom * Math.exp(-event.deltaY * .002), { x: event.clientX - bounds.left - value.origin.x, y: event.clientY - bounds.top - value.origin.y }))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [updateCrop])

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!image || isSample || event.button !== 0 || points.current.size >= 2) return
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = points.current.get(event.pointerId)
    const value = current.current
    if (!previous || !value.image) return
    const before = [...points.current.values()]
    const nextPoint = { x: event.clientX, y: event.clientY }
    points.current.set(event.pointerId, nextPoint)
    if (before.length === 2) {
      const after = [...points.current.values()]
      const distance = Math.hypot(before[1].x - before[0].x, before[1].y - before[0].y)
      if (distance < 1) return
      const middle = { x: (before[0].x + before[1].x) / 2, y: (before[0].y + before[1].y) / 2 }
      const nextMiddle = { x: (after[0].x + after[1].x) / 2, y: (after[0].y + after[1].y) / 2 }
      const bounds = event.currentTarget.getBoundingClientRect()
      const zoomed = zoomPhotoCrop(value.photo, value.image, value.frame, value.photo.zoom * Math.hypot(after[1].x - after[0].x, after[1].y - after[0].y) / distance, { x: middle.x - bounds.left - value.origin.x, y: middle.y - bounds.top - value.origin.y })
      updateCrop(panPhotoCrop(zoomed, value.image, value.frame, nextMiddle.x - middle.x, nextMiddle.y - middle.y))
    } else updateCrop(panPhotoCrop(value.photo, value.image, value.frame, nextPoint.x - previous.x, nextPoint.y - previous.y))
  }
  function pointerEnd(event: PointerEvent<HTMLDivElement>) { points.current.delete(event.pointerId) }
  function setZoom(zoom: number) { const value = current.current; if (value.image && !value.isSample) updateCrop(zoomPhotoCrop(value.photo, value.image, value.frame, zoom)) }
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!image || isSample) return
    const step = event.shiftKey ? 40 : 10
    const movement: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (movement[event.key]) { event.preventDefault(); updateCrop(panPhotoCrop(current.current.photo, image, frame, ...movement[event.key])) }
    else if (['+', '=', '-'].includes(event.key)) { event.preventDefault(); setZoom(current.current.photo.zoom + (event.key === '-' ? -.1 : .1)) }
    else if (event.key === 'Home') { event.preventDefault(); updateCrop({ focalX: 50, focalY: 50, zoom: 1 }) }
  }

  return <div className="photo-cropper">
    <div ref={stage} className={`photo-crop-stage ${image && !isSample ? 'is-ready' : ''}`} tabIndex={0} role="group" aria-label="사진 표시 영역 조정" aria-describedby={unavailable ? undefined : isSample ? helpId : `${helpId} ${helpId}-keyboard`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onKeyDown={keyDown}>
      {!unavailable && <img src={photo.url} alt="표시할 영역을 조정하는 사진" draggable={false} onLoad={event => { setImage({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }); onReady(photo.url, true) }} onError={() => { setFailed(true); setImage(null); onReady(photo.url, false) }} style={isSample ? { inset: 16, width: 'calc(100% - 32px)', height: 'calc(100% - 32px)', objectFit: 'contain' } : { width: geometry?.width, height: geometry?.height, left: origin.x + (geometry?.x ?? 0), top: origin.y + (geometry?.y ?? 0), visibility: geometry ? 'visible' : 'hidden' }} />}
      {(!image || unavailable) && <p className="photo-crop-state" role="status">{unavailable ? '사진을 미리 볼 수 없어요.' : '사진을 준비하고 있어요.'}</p>}
      {image && !isSample && <div className="photo-crop-frame" aria-hidden="true" style={{ left: origin.x, top: origin.y, width: frame.width, height: frame.height }}><span /></div>}
    </div>
    {!unavailable && <p id={helpId} className="photo-crop-help">{isSample ? '예시 일러스트는 전체 모습으로 표시돼요.' : '사진을 드래그해 위치를 옮기고, 휠이나 두 손가락으로 크기를 조절해 주세요.'}</p>}
    {!unavailable && !isSample && <span id={`${helpId}-keyboard`} className="sr-only">방향키로 사진을 이동하고 더하기·빼기로 확대하거나 축소할 수 있어요. Home 키로 초기화해요.</span>}
  </div>
}
