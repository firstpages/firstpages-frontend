import type { CSSProperties } from 'react'
import type { Photo } from './types'

export type PhotoCrop = Pick<Photo, 'focalX' | 'focalY' | 'zoom'>
export interface ImageSize { width: number; height: number }
export const MIN_PHOTO_ZOOM = 1
export const MAX_PHOTO_ZOOM = 3
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function normalizePhotoCrop(crop: PhotoCrop): PhotoCrop {
  return {
    focalX: clamp(Number.isFinite(crop.focalX) ? crop.focalX : 50, 0, 100),
    focalY: clamp(Number.isFinite(crop.focalY) ? crop.focalY : 50, 0, 100),
    zoom: clamp(Number.isFinite(crop.zoom) ? crop.zoom : 1, MIN_PHOTO_ZOOM, MAX_PHOTO_ZOOM),
  }
}

/** The exact cover image rectangle used by both the gesture editor and CSS. */
export function photoCropGeometry(image: ImageSize, frame: ImageSize, source: PhotoCrop) {
  const crop = normalizePhotoCrop(source)
  const scale = Math.max(frame.width / image.width, frame.height / image.height) * crop.zoom
  const width = image.width * scale
  const height = image.height * scale
  return { width, height, x: (frame.width - width) * crop.focalX / 100, y: (frame.height - height) * crop.focalY / 100 }
}

export function panPhotoCrop(source: PhotoCrop, image: ImageSize, frame: ImageSize, dx: number, dy: number): PhotoCrop {
  const crop = normalizePhotoCrop(source)
  const geometry = photoCropGeometry(image, frame, crop)
  return {
    ...crop,
    focalX: geometry.width > frame.width + .001 ? clamp((geometry.x + dx) / (frame.width - geometry.width) * 100, 0, 100) : crop.focalX,
    focalY: geometry.height > frame.height + .001 ? clamp((geometry.y + dy) / (frame.height - geometry.height) * 100, 0, 100) : crop.focalY,
  }
}

/** Zoom around a point in the crop rectangle without moving that image point. */
export function zoomPhotoCrop(source: PhotoCrop, image: ImageSize, frame: ImageSize, zoom: number, point = { x: frame.width / 2, y: frame.height / 2 }): PhotoCrop {
  const crop = normalizePhotoCrop(source)
  const before = photoCropGeometry(image, frame, crop)
  const next = normalizePhotoCrop({ ...crop, zoom })
  const after = photoCropGeometry(image, frame, next)
  const ratio = next.zoom / crop.zoom
  const x = point.x - (point.x - before.x) * ratio
  const y = point.y - (point.y - before.y) * ratio
  return { ...next, focalX: after.width > frame.width + .001 ? clamp(x / (frame.width - after.width) * 100, 0, 100) : crop.focalX, focalY: after.height > frame.height + .001 ? clamp(y / (frame.height - after.height) * 100, 0, 100) : crop.focalY }
}

/** Clip the transformed image to its original box, even in un-clipped layouts. */
export function photoCropStyle(source: PhotoCrop): CSSProperties {
  const { focalX, focalY, zoom } = normalizePhotoCrop(source)
  const inset = (zoom - 1) / zoom
  return {
    objectFit: 'cover',
    objectPosition: `${focalX}% ${focalY}%`,
    transformOrigin: `${focalX}% ${focalY}%`,
    transform: `scale(${zoom})`,
    clipPath: `inset(${inset * focalY}% ${inset * (100 - focalX)}% ${inset * (100 - focalY)}% ${inset * focalX}%)`,
  }
}
