import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Check, MapPin, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { useOverlayPresentation } from '@/components/ui/use-overlay-presentation'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { loadKakao, type KakaoAddress, type KakaoPlace } from '@/lib/kakao'
import { VenueLocationPicker } from './VenueLocationPicker'
import './EditorVenueModal.css'

export type VenuePlace = { id: string; name: string; address: string; lat: number; lng: number }
type Phase = 'idle' | 'loading' | 'ready' | 'empty' | 'error'
type Selection = { place: VenuePlace; revision: number }

function validCoordinates(place: VenuePlace) {
  return Number.isFinite(place.lat) && Number.isFinite(place.lng) && Math.abs(place.lat) <= 90 && Math.abs(place.lng) <= 180
}

function VenueSkeleton() {
  return <div className="editor-venue-skeleton" aria-hidden="true">{[0, 1, 2].map(index => <div className="editor-venue-skeleton-row" key={index}>
    <Skeleton sequence={index} className="editor-venue-skeleton-icon" />
    <div><Skeleton sequence={index} className="editor-venue-skeleton-title" /><Skeleton sequence={index} className="editor-venue-skeleton-address" /></div>
  </div>)}</div>
}

export function EditorVenueModal({ containerRef, open, onClose, onSelect }: {
  containerRef: RefObject<HTMLDivElement | null>
  open: boolean
  onClose: () => void
  onSelect: (place: VenuePlace) => void
}) {
  const hasKey = Boolean(import.meta.env.VITE_KAKAO_MAP_APP_KEY)
  const searchId = useId()
  const popup = useRef<HTMLDivElement | null>(null)
  const body = useRef<HTMLDivElement | null>(null)
  const input = useRef<HTMLInputElement | null>(null)
  const launcher = useRef<HTMLElement | null>(null)
  const active = useRef(open)
  const request = useRef(0)
  const runningQuery = useRef('')
  const selectionRevision = useRef(0)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<VenuePlace[]>([])
  const [phase, setPhase] = useState<Phase>('idle')
  const [message, setMessage] = useState('')
  const [selection, setSelection] = useState<Selection | null>(null)
  const measureBody = useScrollbarGutter(body, open)
  const invalidateRequest = useCallback(() => { request.current++; runningQuery.current = '' }, [])

  useEffect(() => {
    active.current = open
    if (open) return () => { active.current = false; invalidateRequest() }
    const remember = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, [role=button]') : null
      if (target && !target.closest('.editor-venue-modal')) launcher.current = target
    }
    document.addEventListener('click', remember, true)
    return () => document.removeEventListener('click', remember, true)
  }, [open, invalidateRequest])

  const close = useCallback(() => {
    active.current = false
    invalidateRequest()
    onClose()
  }, [onClose, invalidateRequest])

  const resetAfterClose = useCallback(() => {
    if (active.current) return
    setQuery('')
    setResults([])
    setSelection(null)
    setPhase('idle')
    setMessage('')
  }, [])

  const changeQuery = useCallback((value: string) => {
    invalidateRequest()
    setQuery(value)
    setResults([])
    setSelection(null)
    setPhase('idle')
    setMessage('')
  }, [invalidateRequest])

  const search = useCallback(async () => {
    const keyword = query.trim()
    if (!active.current || !hasKey || !keyword || runningQuery.current === keyword) return
    const generation = ++request.current
    runningQuery.current = keyword
    setResults([])
    setSelection(null)
    setPhase('loading')
    setMessage('')
    body.current?.scrollTo({ top: 0 })
    const current = () => active.current && request.current === generation
    try {
      const maps = await loadKakao()
      if (!current()) return
      const places = await new Promise<KakaoPlace[]>((resolve, reject) => {
        new maps.services.Places().keywordSearch(keyword, (data, status) => {
          if (status === maps.services.Status.OK) resolve(data)
          else if (status === maps.services.Status.ZERO_RESULT) resolve([])
          else reject(new Error('장소를 검색하지 못했어요. 잠시 후 다시 검색해 주세요.'))
        })
      })
      if (!current()) return
      let found = places.map(place => ({ id: place.id, name: place.place_name, address: place.road_address_name || place.address_name, lat: Number(place.y), lng: Number(place.x) })).filter(validCoordinates)
      let addressResult = false
      if (!found.length) {
        const addresses = await new Promise<KakaoAddress[]>((resolve, reject) => {
          new maps.services.Geocoder().addressSearch(keyword, (data, status) => {
            if (status === maps.services.Status.OK) resolve(data)
            else if (status === maps.services.Status.ZERO_RESULT) resolve([])
            else reject(new Error('주소를 검색하지 못했어요. 잠시 후 다시 검색해 주세요.'))
          })
        })
        if (!current()) return
        found = addresses.map((address, index) => ({ id: `address-${index}-${address.x}-${address.y}`, name: keyword, address: address.address_name, lat: Number(address.y), lng: Number(address.x) })).filter(validCoordinates)
        addressResult = found.length > 0
      }
      setResults(found)
      setPhase(found.length ? 'ready' : 'empty')
      setMessage(addressResult ? '주소 검색 결과예요. 지도에서 위치를 확인하고 선택해 주세요.' : '')
    } catch (error) {
      if (!current()) return
      setPhase('error')
      setMessage(error instanceof Error && error.message.startsWith('주소를') ? error.message : '장소를 불러오지 못했어요. 검색 버튼으로 다시 시도해 주세요.')
    } finally {
      if (current()) runningQuery.current = ''
    }
  }, [query, hasKey])

  const selectPlace = useCallback((place: VenuePlace) => {
    if (!active.current) return
    setSelection({ place: { ...place }, revision: ++selectionRevision.current })
    body.current?.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])
  const changePosition = useCallback((lat: number, lng: number) => {
    if (!active.current) return
    setSelection(previous => previous ? { ...previous, place: { ...previous.place, lat, lng } } : null)
  }, [])
  const confirm = useCallback(() => {
    if (!active.current || !selection || phase !== 'ready') return
    active.current = false
    invalidateRequest()
    onSelect(selection.place)
  }, [selection, phase, onSelect, invalidateRequest])

  const status = !hasKey ? '지도가 아직 연결되지 않았어요.' : phase === 'loading' ? '장소를 검색하고 있어요.' : phase === 'error' ? message : phase === 'empty' ? '검색 결과가 없어요.' : selection ? `${selection.place.name}을 선택했어요.` : phase === 'ready' ? `${results.length}개의 장소를 찾았어요.` : ''
  const content = useMemo(() => <>
    <form className="editor-venue-modal-search text-field" onSubmit={event => { event.preventDefault(); void search() }} role="search">
      <div className="text-field-heading"><label htmlFor={searchId}>예식장 이름 또는 주소</label></div>
      <div className="editor-venue-modal-search-control">
        <span className="editor-venue-modal-search-icon" aria-hidden="true"><Search size={24} /></span>
        <Input ref={input} id={searchId} value={query} onChange={event => changeQuery(event.target.value)} aria-label="예식장 이름 또는 주소" placeholder="예: 더채플앳청담" autoComplete="off" enterKeyHint="search" disabled={!hasKey} />
      </div>
    </form>
    <div ref={measureBody} className="editor-venue-modal-body">
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      <div className="editor-venue-modal-results" aria-busy={phase === 'loading'}>
        {!hasKey ? <div className="editor-venue-modal-empty"><MapPin size={24} aria-hidden="true" /><strong>지도가 아직 연결되지 않았어요</strong><p>지도 연결 후 장소를 검색하고 선택할 수 있어요.</p></div>
          : phase === 'loading' ? <VenueSkeleton />
            : phase === 'error' ? <div className="editor-venue-modal-empty"><Search size={24} aria-hidden="true" /><strong>장소를 불러오지 못했어요</strong><p>{message}</p></div>
              : phase === 'empty' ? <div className="editor-venue-modal-empty"><Search size={24} aria-hidden="true" /><strong>검색 결과가 없어요</strong><p>다른 예식장 이름이나 주소로 검색해 주세요.</p></div>
                : phase === 'idle' ? <div className="editor-venue-modal-empty"><Search size={24} aria-hidden="true" /><strong>예식장을 찾아보세요</strong><p>이름이나 주소로 검색한 뒤 지도에서 위치를 확인해 주세요.</p></div>
                  : <>
                    {selection && <section className="editor-venue-modal-selected" aria-label="선택한 장소">
                      <p className="editor-venue-modal-kicker">선택한 장소</p>
                      <h2>{selection.place.name}</h2><p className="editor-venue-modal-address">{selection.place.address}</p>
                      <VenueLocationPicker key={`${selection.place.id}:${selection.revision}`} lat={selection.place.lat} lng={selection.place.lng} venue={selection.place.name} onPosition={changePosition} />
                    </section>}
                    <div className="editor-venue-modal-result-heading"><h2>검색 결과</h2><span>{results.length}곳</span></div>
                    {message && <p className="editor-venue-modal-search-note">{message}</p>}
                    <ul className="editor-venue-modal-result-list">{results.map(place => <li key={place.id}>
                      <Button type="button" variant="ghost" className="editor-venue-result action-feedback" aria-pressed={selection?.place.id === place.id} onClick={() => selectPlace(place)}>
                        <span className="editor-venue-result-pin"><MapPin size={24} aria-hidden="true" /></span>
                        <span className="editor-venue-result-copy"><strong>{place.name}</strong><span>{place.address}</span></span>
                        {selection?.place.id === place.id && <Check size={24} className="editor-venue-result-check" aria-hidden="true" />}
                      </Button>
                    </li>)}</ul>
                  </>}
      </div>
    </div>
  </>, [search, searchId, hasKey, query, changeQuery, measureBody, status, phase, message, selection, results, changePosition, selectPlace])
  const footer = useMemo(() => <Button type="button" size="lg" className="editor-venue-modal-confirm" disabled={!selection || phase !== 'ready' || !hasKey} onClick={confirm}>장소 선택하기</Button>, [selection, phase, hasKey, confirm])
  const presentation = useOverlayPresentation(open, { title: '장소 검색', children: content, footer })

  return <Dialog.Root open={open} onOpenChange={value => { if (!value) close() }} onOpenChangeComplete={value => { if (!value) resetAfterClose() }} disablePointerDismissal>
    <Dialog.Portal container={containerRef} className="editor-venue-modal-portal">
      <Dialog.Backdrop className="editor-venue-modal-backdrop" />
      <Dialog.Popup ref={popup} className="editor-venue-modal" initialFocus={popup} finalFocus={() => launcher.current?.isConnected ? launcher.current : document.querySelector<HTMLElement>('.editor-search-button') ?? true}>
        <Dialog.Title className="sr-only">{presentation.title}</Dialog.Title>
        <Dialog.Description className="sr-only">예식장 이름이나 주소를 검색한 뒤 장소와 지도 위치를 확인하고 선택해 주세요.</Dialog.Description>
        <ScreenHeader className="editor-venue-modal-header" title={presentation.title} align="center" actions={<Button type="button" variant="ghost" size="icon" className="icon-button editor-venue-modal-close" aria-label="장소 검색 닫기" onClick={close}><X size={24} aria-hidden="true" /></Button>} />
        {presentation.children}
        <footer className="editor-venue-modal-footer"><ScrollFade targetRef={body} enabled={open} />{presentation.footer}</footer>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}
