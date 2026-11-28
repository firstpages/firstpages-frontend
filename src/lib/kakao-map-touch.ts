import type { KakaoLatLng, KakaoPoint, MapInstance } from './kakao'
import './kakao-map-touch.css'

/** Supply touch gestures when the SDK was initialized with desktop mouse handlers. */
export function attachKakaoMapTouchFallback(container: HTMLElement, map: MapInstance, point: (x: number, y: number) => KakaoPoint) {
  let pan: { x: number; y: number; anchor: KakaoLatLng } | null = null
  let pinch: { distance: number; level: number; anchor: KakaoLatLng } | null = null
  let handled = false
  const distance = (touches: TouchList) => Math.hypot(touches[1].clientX - touches[0].clientX, touches[1].clientY - touches[0].clientY)
  const prevent = (event: TouchEvent) => { if (event.cancelable) event.preventDefault() }

  const begin = (event: TouchEvent) => {
    if (event.touches.length === 1) {
      pan = { x: event.touches[0].clientX, y: event.touches[0].clientY, anchor: map.getCenter() }
      pinch = null
      handled = false
    } else if (event.touches.length >= 2) {
      const rect = container.getBoundingClientRect()
      const x = (event.touches[0].clientX + event.touches[1].clientX) / 2 - rect.left
      const y = (event.touches[0].clientY + event.touches[1].clientY) / 2 - rect.top
      pinch = { distance: distance(event.touches), level: map.getLevel(), anchor: map.getProjection().coordsFromContainerPoint(point(x, y)) }
      pan = null
      handled = true
      prevent(event)
    }
  }

  const move = (event: TouchEvent) => {
    if (event.touches.length >= 2 && pinch) {
      const scale = distance(event.touches) / pinch.distance
      if (scale > 0 && Number.isFinite(scale)) {
        const level = Math.max(1, Math.min(14, Math.round(pinch.level - Math.log2(scale))))
        if (level !== map.getLevel()) map.setLevel(level, { anchor: pinch.anchor, animate: false })
      }
      prevent(event)
    } else if (event.touches.length === 1 && pan) {
      const touch = event.touches[0]
      const dx = touch.clientX - pan.x
      const dy = touch.clientY - pan.y
      if (!handled && Math.hypot(dx, dy) < 4) return
      const projection = map.getProjection()
      const center = projection.containerPointFromCoords(pan.anchor)
      map.setCenter(projection.coordsFromContainerPoint(point(center.x - dx, center.y - dy)))
      handled = true
      prevent(event)
    }
  }

  const end = (event: TouchEvent) => {
    // Cancel compatibility mouse clicks after a drag, while preserving taps in the picker.
    if (handled) prevent(event)
    pinch = null
    pan = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY, anchor: map.getCenter() } : null
  }
  const cancel = () => { pan = null; pinch = null; handled = false }

  container.classList.add('kakao-map-touch-fallback')
  container.addEventListener('touchstart', begin, { passive: false })
  container.addEventListener('touchmove', move, { passive: false })
  container.addEventListener('touchend', end, { passive: false })
  container.addEventListener('touchcancel', cancel)
  return () => {
    container.classList.remove('kakao-map-touch-fallback')
    container.removeEventListener('touchstart', begin)
    container.removeEventListener('touchmove', move)
    container.removeEventListener('touchend', end)
    container.removeEventListener('touchcancel', cancel)
  }
}
