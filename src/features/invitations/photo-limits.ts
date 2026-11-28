export const MAX_GALLERY_PHOTOS = 6

export function remainingGallerySlots(count: number): number {
  return Math.max(0, MAX_GALLERY_PHOTOS - count)
}
