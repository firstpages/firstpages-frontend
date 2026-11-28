import { useRef, useState, type FormEvent } from 'react'
import { ChevronRight, CircleAlert, Clipboard } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useStudio } from '@/app/store'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { BottomAction } from '@/components/ui/bottom-action'
import { Button } from '@/components/ui/button'
import { IllustratedEmptyState } from '@/components/ui/illustrated-empty-state'
import { ModalPopup } from '@/components/ui/modal-popup'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { TextField } from '@/components/ui/text-field'
import { RsvpOptions, type RsvpOptionsValue } from '@/features/responses/RsvpOptions'
import { rsvpApi, rsvpErrorCode, type RsvpUpdateRequest } from '@/features/responses/rsvp-api'
import { AccountPrompt } from './AccountPrompt'
import './account.css'
import './response-management.css'

export function ResponseManagement({ invitationId, responseId }: { invitationId: string; responseId?: string }) {
  const listPath = `/invitations/${encodeURIComponent(invitationId)}/responses`
  const { user } = useStudio()
  if (!user) return <>
    {responseId && <ScreenHeader title="참석 응답 편집" align="center" back={{ to: listPath, label: '참석 응답으로 돌아가기' }} />}
    <div className="page-content content-scroll-region"><AccountPrompt next={responseId ? `${listPath}/${encodeURIComponent(responseId)}` : listPath} /></div>
  </>
  return <OwnerResponses key={user.id} ownerId={user.id} invitationId={invitationId} responseId={responseId} listPath={listPath} />
}

const visiblePageSize = 20

const filters = [
  { key: 'all', label: '전체', empty: '아직 도착한 참석 응답이 없어요' },
  { key: 'attending', label: '참석', empty: '참석 응답이 없어요' },
  { key: 'declining', label: '불참', empty: '불참 응답이 없어요' },
] as const

const sideFilters = [
  { value: 'all', label: '전체' },
  { value: 'groom', label: '신랑' },
  { value: 'bride', label: '신부' },
] as const

const metrics = [
  { key: 'attendingGuests', label: '참석 인원', unit: '명' },
  { key: 'mealGuests', label: '식사 인원', unit: '명' },
  { key: 'declinedResponses', label: '불참 응답', unit: '건' },
] as const

const mutationErrors: Record<string, string> = {
  INVALID_INPUT: '입력한 내용을 확인해 주세요',
  RSVP_INVALID_COUNTS: '동반·식사 인원을 확인해 주세요',
  UNAUTHORIZED: '다시 로그인해 주세요',
  ACCESS_DENIED: '잠시 후 다시 시도해 주세요',
  INVITATION_NOT_FOUND: '청첩장을 찾을 수 없어요',
  RSVP_NOT_FOUND: '해당 참석 응답을 찾을 수 없어요',
  RSVP_ALREADY_SUBMITTED: '이미 같은 참석 응답이 있어요',
}

function OwnerResponses({ ownerId, invitationId, responseId, listPath }: { ownerId: string; invitationId: string; responseId?: string; listPath: string }) {
  const navigate = useNavigate()
  const { notify } = useStudio()
  const working = useRef(false)
  const [pending, setPending] = useState<'save' | 'delete' | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const contentScroll = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<(typeof filters)[number]['key']>('all')
  const [sideFilter, setSideFilter] = useState<(typeof sideFilters)[number]['value']>('all')
  const [visibleLimit, setVisibleLimit] = useState(visiblePageSize)
  const query = useQuery({
    queryKey: ['rsvp', ownerId, invitationId],
    queryFn: ({ signal }) => rsvpApi.listAll(invitationId, signal),
    retry: false,
    gcTime: 0,
  })
  const summary = query.data?.summary
  const response = responseId && query.data?.items.find(item => String(item.id) === responseId)
  const sideStats = sideFilter === 'all' ? undefined : summary?.[sideFilter]
  const summaryTitle = { all: '전체 응답 통계', groom: '신랑 측 응답 통계', bride: '신부 측 응답 통계' }[sideFilter]
  const sideEntries = (query.data?.items ?? []).filter(item => sideFilter === 'all' || item.guestSide.toLowerCase() === sideFilter)
  const attendingEntries = sideEntries.filter(item => item.attending)
  const decliningEntries = sideEntries.filter(item => !item.attending)
  const responsesByStatus = { all: sideEntries, attending: attendingEntries, declining: decliningEntries }
  const filtered = responsesByStatus[filter]
  const visible = filtered.slice(0, visibleLimit)
  const canLoadMore = visible.length < filtered.length

  async function mutate(action: 'delete' | RsvpUpdateRequest) {
    if (!responseId || !response || working.current) return
    const deleting = action === 'delete'
    working.current = true
    setPending(deleting ? 'delete' : 'save')
    try {
      if (deleting) await rsvpApi.delete(invitationId, responseId)
      else await rsvpApi.update(invitationId, responseId, action)

      setDeleteOpen(false)
      setVisibleLimit(visiblePageSize)
      await query.refetch()
      notify(deleting ? '참석 응답을 삭제했어요' : '참석 응답을 저장했어요')
      contentScroll.current?.scrollTo({ top: 0, behavior: 'instant' })
      await navigate(listPath, { replace: true })
    } catch (error) {
      const code = rsvpErrorCode(error)
      notify(code && Object.hasOwn(mutationErrors, code) ? mutationErrors[code]
        : deleting ? '참석 응답을 삭제하지 못했어요' : '참석 응답을 저장하지 못했어요', 'error')
    } finally {
      working.current = false
      setPending(null)
    }
  }

  return <div className="content-frame">
    {responseId && <ScreenHeader title="참석 응답 편집" align="center"
      back={{ label: '참석 응답으로 돌아가기', disabled: pending !== null, onClick: () => { if (!working.current) void navigate(listPath, { replace: true }) } }}
      actions={response && !query.isError ? <Button type="button" variant="ghost" className="screen-header-delete-action"
        disabled={pending !== null} onClick={() => setDeleteOpen(true)}>삭제</Button> : undefined}
    />}
    <div ref={contentScroll} className="content-scroll-region" role="region" tabIndex={0} aria-label="참석 응답 목록">
      <div className="management-page page-content">
        {query.isPending ? <div className="empty-state" role="status"><LoadingSpinner /><span className="sr-only">참석 응답을 불러오고 있어요</span></div>
          : query.isError || !summary ? <div className="empty-state">
            <h2>{rsvpErrorCode(query.error) === 'INVITATION_NOT_FOUND' ? '청첩장을 찾을 수 없어요' : '참석 응답을 불러오지 못했어요'}</h2>
            <Button variant="secondary" disabled={query.isFetching} onClick={() => void query.refetch({ cancelRefetch: false })}>다시 시도</Button>
          </div> : responseId ? (
            response ? <ResponseEditor key={response.id} response={response} pending={pending} onSave={request => void mutate(request)} />
              : <div className="empty-state"><h2>참석 응답을 찾을 수 없어요</h2><Link className="button secondary" to={listPath}>목록으로 돌아가기</Link></div>
          ) : <div className="response-sections">
            <div>
              <section className="response-attendance-summary" aria-label={summaryTitle} aria-describedby="rsvp-attendance-count-note">
                <dl className="response-summary-counts">
                  {metrics.map(({ key, label, unit }) => <div key={key}>
                    <dt>{label}</dt>
                    <dd>{(sideStats?.[key] ?? (summary.groom[key] + summary.bride[key])).toLocaleString('ko-KR')}<span>{unit}</span></dd>
                  </div>)}
                </dl>
              </section>
              <p className="response-attendance-note" id="rsvp-attendance-count-note">
                <CircleAlert size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>참석 인원과 식사 인원에는 동반 인원이 포함될 수 있어요.</span>
              </p>
            </div>
            <hr className="response-summary-divider" />
            <SegmentedControl name="rsvp-guest-side" aria-label="하객 구분 필터" value={sideFilter}
              options={sideFilters} onValueChange={value => { setSideFilter(value); setVisibleLimit(visiblePageSize) }} />
            <div className="response-filter-scroll" role="group" aria-label="참석 응답 필터">
              {filters.map(({ key, label }) => <button type="button" className="chip" key={key}
                aria-pressed={filter === key} onClick={() => { setFilter(key); setVisibleLimit(visiblePageSize) }}>{label}
                <span className="response-filter-count">{responsesByStatus[key].length}</span></button>)}
            </div>
            <div className="response-results">
              {visible.length > 0 ? <ol role="list" aria-label="하객 응답">
                {visible.map((item, index) => <li className="response-row" key={item.id}>
                  <span className="response-row-number" aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3>{item.guestName} <span className={`response-status ${item.attending ? '' : 'declining'}`}>{item.attending ? '참석' : '불참'}</span></h3>
                    <p>
                      {item.attending && <>동반 {item.companionCount ?? 0}명 · 식사 {item.mealCount ?? 0}명 · </>}
                      <time dateTime={item.createdAt.slice(0, 10)}>{item.createdAt.slice(0, 10)}</time>
                    </p>
                  </div>
                  <Link className="icon-button icon-button-small-icon" to={`${listPath}/${item.id}`} aria-label={`${item.guestName} 님 참석 응답 편집`}>
                    <ChevronRight aria-hidden="true" />
                  </Link>
                </li>)}
              </ol> : <IllustratedEmptyState className="rsvp-empty" art={<Clipboard aria-hidden="true" size={40} strokeWidth={1.6} />} title={filters.find(item => item.key === filter)!.empty} description="하객이 제출한 참석 응답을 여기서 확인할 수 있어요." />}
            </div>
          </div>}
      </div>
    </div>
    {!responseId && canLoadMore ? <BottomAction targetRef={contentScroll}>
      <Button size="lg" type="button" onClick={() => setVisibleLimit(limit => limit + visiblePageSize)}>더 보기</Button>
    </BottomAction> : <ScrollFade targetRef={contentScroll} className="page-scroll-fade" />}
    <ModalPopup open={Boolean(responseId && deleteOpen)} onOpenChange={value => { if (!working.current) setDeleteOpen(value) }}
      title="참석 응답을 삭제할까요?" description="삭제하면 되돌릴 수 없어요."
      footer={<>
        <Button type="button" variant="secondary" disabled={pending !== null} onClick={() => { if (!working.current) setDeleteOpen(false) }}>취소</Button>
        <Button type="button" variant="destructive" loadingLabel={pending === 'delete' ? '삭제 중' : undefined} onClick={() => void mutate('delete')}>삭제하기</Button>
      </>} />
  </div>
}


type RsvpResponse = Awaited<ReturnType<typeof rsvpApi.listAll>>['items'][number]

function ResponseEditor({ response, pending, onSave }: {
  response: RsvpResponse
  pending: 'save' | 'delete' | null
  onSave: (request: RsvpUpdateRequest) => void
}) {
  const [name, setName] = useState(response.guestName)
  const [options, setOptions] = useState<RsvpOptionsValue>(() => ({
    side: response.guestSide,
    attendance: response.attending ? 'attending' : 'declining',
    companions: response.companionCount ?? 0,
    meals: response.mealCount ?? 0,
  }))

  const guestName = name.trim()
  const attending = options.attendance === 'attending'
  const request: RsvpUpdateRequest = {
    guestName,
    guestSide: options.side,
    attending,
    companionCount: attending ? options.companions : 0,
    mealCount: attending ? options.meals : 0,
  }
  const changed = guestName !== response.guestName || request.guestSide !== response.guestSide || attending !== response.attending
    || request.companionCount !== (response.companionCount ?? 0) || request.mealCount !== (response.mealCount ?? 0)
  const invalidName = guestName.length < 1 || guestName.length > 20

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pending && changed && !invalidName) onSave(request)
  }

  return <form className="stack response-editor" onSubmit={submit}>
    <TextField label="이름" value={name} onChange={setName} maxLength={20} required disabled={pending !== null}
      error={invalidName ? '이름을 1~20자로 입력해 주세요.' : undefined} />
    <RsvpOptions value={options} onChange={setOptions} disabled={pending !== null} />
    <Button type="submit" size="lg" className="response-editor-save" disabled={!changed || invalidName || pending !== null}
      loadingLabel={pending === 'save' ? '저장 중' : undefined}>저장하기</Button>
  </form>
}
