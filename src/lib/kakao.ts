import { attachKakaoMapTouchFallback } from './kakao-map-touch'

export type MapInstance = {
  setDraggable: (value: boolean) => void
  setZoomable: (value: boolean) => void
  relayout: () => void
  setCenter: (position: unknown) => void
  getCenter: () => KakaoLatLng
  getLevel: () => number
  setLevel: (level: number, options?: { anchor?: KakaoLatLng; animate?: boolean }) => void
  getProjection: () => {
    containerPointFromCoords: (position: KakaoLatLng) => KakaoPoint
    coordsFromContainerPoint: (point: KakaoPoint) => KakaoLatLng
  }
}

export type KakaoPoint = { x: number; y: number }
export type KakaoLatLng = { getLat: () => number; getLng: () => number }
export type KakaoMapEvent = { latLng: KakaoLatLng }
export type KakaoAddress = { address_name: string; x: string; y: string }

export type KakaoPlace = {
  id: string
  place_name: string
  address_name: string
  road_address_name: string
  x: string
  y: string
}

type KakaoMaps = {
  load: (callback: () => void) => void
  LatLng: new (lat: number, lng: number) => KakaoLatLng
  Point: new (x: number, y: number) => KakaoPoint
  Map: new (container: HTMLElement, options: { center: unknown; level: number }) => MapInstance
  Marker: new (options: { map: MapInstance; position: unknown }) => { setMap: (map: MapInstance | null) => void; setPosition: (position: KakaoLatLng) => void }
  event: {
    addListener: (target: MapInstance, event: string, callback: (event: KakaoMapEvent) => void) => void
    removeListener: (target: MapInstance, event: string, callback: (event: KakaoMapEvent) => void) => void
  }
  services: {
    Places: new () => { keywordSearch: (query: string, callback: (data: KakaoPlace[], status: string) => void) => void }
    Geocoder: new () => { addressSearch: (query: string, callback: (data: KakaoAddress[], status: string) => void) => void }
    Status: { OK: string; ZERO_RESULT: string; ERROR: string }
  }
}

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps }
  }
}

let sdkPromise: Promise<KakaoMaps> | null = null
let sdkUsesNativeTouch: boolean | undefined

export function attachKakaoMapTouch(container: HTMLElement, map: MapInstance, maps: KakaoMaps) {
  return sdkUsesNativeTouch ? () => {} : attachKakaoMapTouchFallback(container, map, (x, y) => new maps.Point(x, y))
}

export function loadKakao(): Promise<KakaoMaps> {
  const key = import.meta.env.VITE_KAKAO_MAP_APP_KEY as string | undefined
  if (!key) return Promise.reject(new Error('missing-key'))
  if (sdkPromise) return sdkPromise
  // Match SDK 4.5.31's one-time input detection, including switches made later in DevTools.
  const agent = navigator.userAgent
  sdkUsesNativeTouch ??= 'ontouchstart' in document.documentElement && (!agent.includes('Chrome') || agent.includes('Android'))
  sdkPromise = new Promise((resolve, reject) => {
    const complete = () => {
      if (!window.kakao?.maps) return fail()
      window.kakao.maps.load(() => {
        window.clearTimeout(timeout)
        if (window.kakao?.maps.Map) resolve(window.kakao.maps)
        else fail()
      })
    }
    const fail = () => {
      window.clearTimeout(timeout)
      document.querySelector('script[data-firstpage-map]')?.remove()
      sdkPromise = null
      sdkUsesNativeTouch = undefined
      reject(new Error('map-unavailable'))
    }
    const timeout = window.setTimeout(fail, 12000)
    if (window.kakao?.maps) complete()
    else {
      const script = document.createElement('script')
      script.dataset.firstpageMap = 'true'
      script.async = true
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false&libraries=services`
      script.onload = complete
      script.onerror = fail
      document.head.appendChild(script)
    }
  })
  return sdkPromise
}
