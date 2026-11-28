import { useEffect, useRef, useState } from 'react'
import { MapPin, RefreshCw } from 'lucide-react'

import { attachKakaoMapTouch, loadKakao, type MapInstance } from '@/lib/kakao'

export function KakaoMap({ lat, lng, confirmed, venue }: {
  lat: number | null
  lng: number | null
  confirmed: boolean
  venue: string
}) {
  const element = useRef<HTMLDivElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; status: 'ready' | 'error' } | null>(null)
  const requestKey = `${lat}:${lng}:${attempt}`
  const hasKey = Boolean(import.meta.env.VITE_KAKAO_MAP_APP_KEY)
  const locationReady = confirmed && lat !== null && lng !== null
  const state = !locationReady ? 'unconfirmed' : !hasKey ? 'unconfigured' : result?.key === requestKey ? result.status : 'loading'

  useEffect(() => {
    if (!hasKey || !locationReady || lat === null || lng === null) return
    let active = true
    let map: MapInstance | undefined
    let removeTouch: (() => void) | undefined
    let marker: { setMap: (map: MapInstance | null) => void } | undefined
    const resize = new ResizeObserver(() => {
      map?.relayout()
      if (window.kakao?.maps && map) map.setCenter(new window.kakao.maps.LatLng(lat, lng))
    })
    if (element.current) resize.observe(element.current)
    loadKakao().then((maps) => {
      if (!active || !element.current) return
      const position = new maps.LatLng(lat, lng)
      map = new maps.Map(element.current, { center: position, level: 3 })
      map.setDraggable(true)
      map.setZoomable(true)
      removeTouch = attachKakaoMapTouch(element.current, map, maps)
      marker = new maps.Marker({ map, position })
      setResult({ key: requestKey, status: 'ready' })
    }).catch(() => {
      if (active) setResult({ key: requestKey, status: 'error' })
    })
    return () => {
      active = false
      removeTouch?.()
      marker?.setMap(null)
      resize.disconnect()
    }
  }, [lat, lng, hasKey, locationReady, requestKey])

  return (
    <div className="inv-map-wrap">
      <div ref={element} className="inv-map" role="img" aria-label={`${venue || '예식장'} 위치 지도`} />
      {state !== 'ready' && (
        <div className="inv-map-state" role="status">
          <MapPin size={27} strokeWidth={1.5} />
          <strong>{state === 'loading' ? '지도를 불러오고 있어요' : state === 'unconfirmed' ? '지도 위치를 확인 중이에요' : '지도를 표시할 수 없어요'}</strong>
          <span>{state === 'unconfigured' ? '지도 서비스 연결이 준비되지 않았어요. 아래에서 주소와 길찾기를 확인해 주세요.' : state === 'unconfirmed' ? '위치가 확정되면 지도에서 확인할 수 있어요.' : state === 'error' ? '아래 주소와 카카오맵 길찾기를 이용해 주세요.' : '주소와 예식 정보는 바로 확인할 수 있어요.'}</span>
          {state === 'error' && <button className="inv-text-button" type="button" onClick={() => setAttempt((value) => value + 1)}><RefreshCw size={15} /> 지도 다시 불러오기</button>}
        </div>
      )}
    </div>
  )
}
