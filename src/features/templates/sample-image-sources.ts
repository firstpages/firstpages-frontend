import { createContext, useContext } from 'react'
import { colorSampleImages } from './sample-images'

const colorUrls = new Set(Object.values(colorSampleImages).map(image => image.url))
const fullWidthSizes = '(max-width: 430px) 100vw, 430px'

export const SampleImageSizes = createContext(fullWidthSizes)

export function sampleImageSources(url: string | undefined, sizes = fullWidthSizes) {
  if (!url || !colorUrls.has(url)) return undefined

  const stem = url.slice(0, -4)
  return {
    srcSet: `${stem}-440.webp 440w, ${stem}-900.webp 900w`,
    sizes,
  }
}

export function useSampleImageSources(url: string | undefined, thumbnail = false) {
  const inheritedSizes = useContext(SampleImageSizes)
  return sampleImageSources(url, thumbnail ? '(max-width: 430px) 50vw, 215px' : inheritedSizes)
}
