import type { CompleteSamplePhotoBatch } from './complete-sample'
import type { Photo } from './types'
import { MAX_GALLERY_PHOTOS } from './photo-limits'
import { completeExampleImages } from '@/features/templates/photo-example-images'

type ImageKey = keyof typeof completeExampleImages
const photo = (key: ImageKey): Photo => ({ id: `photo-example-${key}`, ...completeExampleImages[key], status: 'ready', focalX: 50, focalY: 50, zoom: 1 })
const covers: Record<string, ImageKey> = {
  'our-moment': 'sunflower',
  'paper-cover': 'seated',
  'photo-letter': 'formal',
  'quiet-vow': 'seaside',
  'sage-frame': 'park',
  'heart-note': 'photobooth',
}

/** A new review set built from the original attached photos. */
export const photoExampleBatch: CompleteSamplePhotoBatch = {
  id: 'photo-review-v2',
  titleLabel: '새 사진 견본',
  photosByTemplate: Object.fromEntries(Object.entries(covers).map(([templateId, hero], index) => {
    const others = (Object.keys(completeExampleImages) as ImageKey[]).filter(key => key !== hero)
    const rotated = [...others.slice(index), ...others.slice(0, index)]
    return [templateId, {
      heroPhoto: photo(hero),
      gallery: rotated.slice(0, MAX_GALLERY_PHOTOS).map(photo),
      guestbookPhoto: photo(rotated[MAX_GALLERY_PHOTOS]),
    }]
  })),
}
