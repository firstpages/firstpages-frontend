import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { attachKakaoMapTouch, loadKakao, type KakaoMapEvent, type MapInstance } from '@/lib/kakao'
import { KakaoMap } from '@/features/invitation/KakaoMap'

export function VenueLocationPicker({ lat, lng, venue, onPosition }: { lat: number; lng: number; venue: string; onPosition: (lat: number, lng: number) => void }) {
  const element = useRef<HTMLDivElement>(null)
  const [initial] = useState({ lat, lng })
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const changePosition = useEffectEvent((event: KakaoMapEvent) => onPosition(event.latLng.getLat(), event.latLng.getLng()))
  const hasKey = !!import.meta.env.VITE_KAKAO_MAP_APP_KEY

  useEffect(() => {
    if (!hasKey) return
    let active = true
    let map: MapInstance | undefined
    let remove: (() => void) | undefined
    const observer = new ResizeObserver(() => map?.relayout())
    if (element.current) observer.observe(element.current)
    loadKakao().then(maps => {
      if (!active || !element.current) return
      const position = new maps.LatLng(initial.lat, initial.lng)
      map = new maps.Map(element.current, { center: position, level: 3 })
      map.setDraggable(true)
      map.setZoomable(true)
      const removeTouch = attachKakaoMapTouch(element.current, map, maps)
      const marker = new maps.Marker({ map, position })
      const onClick = (event: KakaoMapEvent) => { marker.setPosition(event.latLng); changePosition(event) }
      maps.event.addListener(map, 'click', onClick)
      const createdMap = map
      remove = () => { removeTouch(); maps.event.removeListener(createdMap, 'click', onClick); marker.setMap(null) }
      setStatus('ready')
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false; observer.disconnect(); remove?.() }
  }, [initial, hasKey, attempt])

  if (!hasKey) return <KakaoMap lat={lat} lng={lng} confirmed venue={venue} />
  return <div className="editor-location-picker"><div ref={element} className="editor-location-picker-map" role="img" aria-label={`${venue} 위치 선택 지도`} />{status !== 'ready' && <div className="editor-location-picker-state"><MapPin size={25} /><strong>{status === 'loading' ? '지도를 불러오고 있어요' : '지도를 불러오지 못했어요'}</strong>{status === 'error' && <button onClick={() => { setStatus('loading'); setAttempt(value => value + 1) }}>지도 다시 불러오기</button>}</div>}<p>지도를 누르면 정확한 출입구로 위치를 조정할 수 있어요.</p></div>
}
