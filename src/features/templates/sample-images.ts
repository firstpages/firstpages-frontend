import type { Photo } from '@/features/invitations/types'
import { completeExampleImages } from './photo-example-images'

/** Transparent hand-drawn preview set; never inserted into an empty draft. */
export const sampleImages = {
  bouquet: { url: '/images/template-samples/monochrome-transparent-v1/bouquet-standing.png', name: '예시 · 손잡고 꽃다발' },
  backToBack: { url: '/images/template-samples/monochrome-transparent-v1/back-to-back.png', name: '예시 · 등을 맞댄 두 사람' },
  weddingWave: { url: '/images/template-samples/monochrome-transparent-v1/wedding-wave.png', name: '예시 · 결혼식 인사' },
  openArms: { url: '/images/template-samples/monochrome-transparent-v1/open-arms-walk.png', name: '예시 · 팔을 펼치며 걷기' },
  leaningBouquet: { url: '/images/template-samples/monochrome-transparent-v1/leaning-bouquet.png', name: '예시 · 기대어 선 꽃다발 초상' },
  bobBride: { url: '/images/template-samples/monochrome-transparent-v1/bob-bride-bouquet.png', name: '예시 · 단발 신부와 꽃다발' },
  casualEmbrace: { url: '/images/template-samples/monochrome-transparent-v1/casual-close-embrace.png', name: '예시 · 캐주얼 밀착 포즈' },
  standingEmbrace: { url: '/images/template-samples/monochrome-transparent-v1/standing-embrace.png', name: '예시 · 마주 보고 포옹' },
  seated: { url: '/images/template-samples/monochrome-transparent-v1/seated-couple.png', name: '예시 · 큐브 위에 앉은 두 사람' },
  cycling: { url: '/images/template-samples/monochrome-transparent-v1/cycling-together.png', name: '예시 · 꽃바구니 자전거' },
} as const

export type SampleImageId = keyof typeof sampleImages
/** Both transparent variants use full artwork rather than photograph cropping. */
export const colorSampleImages = Object.fromEntries(Object.entries(sampleImages).map(([key, image]) => [key, {
  url: image.url.replace('/monochrome-transparent-v1/', '/color-transparent-v1/'),
  name: image.name.replace('예시 ·', '컬러 예시 ·'),
}])) as Record<SampleImageId, { url: string; name: string }>

const sampleUrls = new Set<string>([...Object.values(sampleImages), ...Object.values(colorSampleImages), ...Object.values(completeExampleImages)].map(image => image.url))

export function isTemplateSampleImage(url: string): boolean { return sampleUrls.has(url) }

export function createSamplePhoto(image: SampleImageId, id = `sample-${image}`): Photo {
  return { id, ...colorSampleImages[image], status: 'ready', focalX: 50, focalY: 50, zoom: 1 }
}

/** Exact, app-owned former examples only. Uploaded and external photos keep their URLs. */
const legacyImages: Record<string, SampleImageId> = {
  '/images/wedding-1.jpg': 'bouquet',
  '/images/wedding-2.jpg': 'openArms',
  '/images/wedding-3.jpg': 'weddingWave',
  '/images/wedding-4.jpg': 'standingEmbrace',
  '/images/template-samples/formal-standing.png': 'bouquet',
  '/images/template-samples/casual-walk.png': 'openArms',
  '/images/template-samples/bubble-moment.png': 'weddingWave',
  '/images/template-samples/casual-walk-wide.png': 'standingEmbrace',
  '/images/template-samples/casual-walk-wide-alt.png': 'backToBack',
  '/images/template-samples/piggyback.png': 'standingEmbrace',
  '/images/template-samples/waving.png': 'weddingWave',
  '/images/template-samples/camera-moment.png': 'leaningBouquet',
  ...Object.fromEntries(Object.entries(sampleImages).flatMap(([key, image]) => ['monochrome-v1', 'monochrome-v2'].map(folder => [
    image.url.replace('/monochrome-transparent-v1/', `/${folder}/`), key as SampleImageId,
  ]))),
}

const legacyColorImages = Object.fromEntries(Object.entries(colorSampleImages).map(([key, image]) => [
  image.url.replace('/color-transparent-v1/', '/color-v1/'), key as SampleImageId,
]))

export function normalizeSamplePhoto(photo: Photo): Photo {
  const image = legacyImages[photo.url]
  if (image) return { ...photo, ...sampleImages[image] }
  const colorImage = legacyColorImages[photo.url]
  return colorImage ? { ...photo, ...colorSampleImages[colorImage] } : photo
}
