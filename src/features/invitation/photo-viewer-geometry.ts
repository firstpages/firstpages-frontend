export interface ViewerSize { width: number; height: number }
export interface ViewerPoint { x: number; y: number }
export interface PhotoView extends ViewerPoint { scale: number }
export const MIN_VIEWER_ZOOM = 1
export const MAX_VIEWER_ZOOM = 4
export const originalPhotoView: PhotoView = { scale: 1, x: 0, y: 0 }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function fitViewerPhoto(image: ViewerSize, frame: ViewerSize): ViewerSize {
  if (!image.width || !image.height || !frame.width || !frame.height) return { width: 0, height: 0 }
  const ratio = Math.min(frame.width / image.width, frame.height / image.height)
  return { width: image.width * ratio, height: image.height * ratio }
}

export function clampPhotoView(view: PhotoView, image: ViewerSize, frame: ViewerSize): PhotoView {
  const scale = clamp(view.scale, MIN_VIEWER_ZOOM, MAX_VIEWER_ZOOM)
  const fit = fitViewerPhoto(image, frame)
  const x = Math.max(0, (fit.width * scale - frame.width) / 2)
  const y = Math.max(0, (fit.height * scale - frame.height) / 2)
  return { scale, x: clamp(view.x, -x, x), y: clamp(view.y, -y, y) }
}

/** Keep the image point under the pointer fixed when zooming. Points are relative to the frame center. */
export function zoomPhotoView(view: PhotoView, scale: number, point: ViewerPoint, image: ViewerSize, frame: ViewerSize): PhotoView {
  const nextScale = clamp(scale, MIN_VIEWER_ZOOM, MAX_VIEWER_ZOOM)
  const ratio = nextScale / view.scale
  return clampPhotoView({ scale: nextScale, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio }, image, frame)
}
