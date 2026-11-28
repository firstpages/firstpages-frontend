import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { calendarMonthCells, dateDisplay, daysInMonth, formatCalendarDate, parseCalendarDate, partsToTime, shiftCalendarDays, shiftCalendarMonths, timeDisplay, timeToParts, todayInSeoul, weekdayOfDate, weekdays } from './wedding-date-utils'
import { editorPlaceholders } from './editor-placeholders'
import './WeddingDateTimePicker.css'

export function WeddingDateTimePicker({ date, time, onChange, dateError, timeError, onDateBlur, onTimeBlur }: {
  date: string; time: string; onChange: (date: string, time: string) => void
  dateError?: string; timeError?: string; onDateBlur?: () => void; onTimeBlur?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [draftDate, setDraftDate] = useState('')
  const [period, setPeriod] = useState<'am' | 'pm'>('pm')
  const [hour, setHour] = useState<number | null>(null)
  const [minute, setMinute] = useState(0)
  const [cursor, setCursor] = useState(() => todayInSeoul())
  const [monthView, setMonthView] = useState(() => { const today = parseCalendarDate(todayInSeoul())!; return { year: today.year, month: today.month } })
  const [yearView, setYearView] = useState(false)
  const [yearInput, setYearInput] = useState('')
  const [openTarget, setOpenTarget] = useState<'date' | 'time'>('date')
  const calendar = useRef<HTMLDivElement>(null)
  const timeSection = useRef<HTMLDivElement>(null)
  const hourTrigger = useRef<HTMLButtonElement>(null)
  const labelId = useId()
  const today = todayInSeoul()
  const draftTime = partsToTime(period, hour, minute)
  const cells = calendarMonthCells(monthView.year, monthView.month)
  const monthLabel = `${monthView.year}년 ${monthView.month}월`
  const yearNumber = Number(yearInput)
  const yearValid = /^\d{1,4}$/.test(yearInput) && yearNumber >= 1 && yearNumber <= 9999

  useEffect(() => {
    if (!open || openTarget !== 'time') return
    const frame = requestAnimationFrame(() => {
      timeSection.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      hourTrigger.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, openTarget])

  function openPicker(target: 'date' | 'time') {
    const validDate = parseCalendarDate(date) ? date : ''
    const parts = timeToParts(time)
    const focusDate = validDate || today
    const parsed = parseCalendarDate(focusDate)!
    setDraftDate(validDate)
    setPeriod(parts.period)
    setHour(parts.hour)
    setMinute(parts.minute)
    setCursor(focusDate)
    setMonthView({ year: parsed.year, month: parsed.month })
    setYearInput(String(parsed.year))
    setYearView(false)
    setOpenTarget(target)
    setOpen(true)
  }

  function focusDay(value: string) {
    const parsed = parseCalendarDate(value)
    if (!parsed) return
    setCursor(value)
    setMonthView({ year: parsed.year, month: parsed.month })
    requestAnimationFrame(() => calendar.current?.querySelector<HTMLButtonElement>(`[data-calendar-date="${value}"]`)?.focus({ preventScroll: true }))
  }

  function moveMonth(amount: number) {
    const currentDay = parseCalendarDate(cursor)?.day || 1
    const visible = formatCalendarDate({ ...monthView, day: Math.min(currentDay, daysInMonth(monthView.year, monthView.month)) })
    const next = shiftCalendarMonths(visible, amount)
    const parsed = parseCalendarDate(next)!
    setCursor(next)
    setMonthView({ year: parsed.year, month: parsed.month })
  }

  function onDayKey(event: KeyboardEvent<HTMLButtonElement>, value: string) {
    let next: string | undefined
    if (event.key === 'ArrowLeft') next = shiftCalendarDays(value, -1)
    else if (event.key === 'ArrowRight') next = shiftCalendarDays(value, 1)
    else if (event.key === 'ArrowUp') next = shiftCalendarDays(value, -7)
    else if (event.key === 'ArrowDown') next = shiftCalendarDays(value, 7)
    else if (event.key === 'Home') next = shiftCalendarDays(value, -weekdayOfDate(value))
    else if (event.key === 'End') next = shiftCalendarDays(value, 6 - weekdayOfDate(value))
    else if (event.key === 'PageUp') next = shiftCalendarMonths(value, event.shiftKey ? -12 : -1)
    else if (event.key === 'PageDown') next = shiftCalendarMonths(value, event.shiftKey ? 12 : 1)
    if (next) { event.preventDefault(); focusDay(next) }
  }

  function selectDay(value: string) {
    setDraftDate(value)
    focusDay(value)
  }

  function chooseMonth(month: number) {
    if (!yearValid) return
    const value = formatCalendarDate({ year: yearNumber, month, day: Math.min(parseCalendarDate(cursor)?.day || 1, daysInMonth(yearNumber, month)) })
    setYearView(false)
    focusDay(value)
  }

  function confirm() {
    onChange(draftDate, draftTime)
    onDateBlur?.()
    onTimeBlur?.()
    setOpen(false)
  }

  function changeOpen(next: boolean) {
    setOpen(next)
    if (!next) (openTarget === 'date' ? onDateBlur : onTimeBlur)?.()
  }

  return <div className="wedding-date-time-picker">
    <div className="wedding-picker-field" data-invalid={dateError ? '' : undefined}><div className="wedding-picker-label">예식 날짜</div><button type="button" className={`wedding-picker-launcher ${dateDisplay(date) ? 'has-value' : ''}`} onClick={() => openPicker('date')} onBlur={() => { if (!open) onDateBlur?.() }} aria-haspopup="dialog" aria-invalid={!!dateError} aria-describedby={dateError ? `${labelId}-date-error` : undefined} aria-label={`예식 날짜 선택${dateDisplay(date) ? `, ${dateDisplay(date)}` : ''}`}><CalendarDays size={20} /><span>{dateDisplay(date) || dateDisplay(editorPlaceholders.date)}</span><ChevronRight size={20} /></button>{dateError && <p id={`${labelId}-date-error`} className="editor-field-error" role="status">{dateError}</p>}</div>
    <div className="wedding-picker-field" data-invalid={timeError ? '' : undefined}><div className="wedding-picker-label">시작 시간</div><button type="button" className={`wedding-picker-launcher ${timeDisplay(time) ? 'has-value' : ''}`} onClick={() => openPicker('time')} onBlur={() => { if (!open) onTimeBlur?.() }} aria-haspopup="dialog" aria-invalid={!!timeError} aria-describedby={timeError ? `${labelId}-time-error` : undefined} aria-label={`예식 시작 시간 선택${timeDisplay(time) ? `, ${timeDisplay(time)}` : ''}`}><Clock3 size={20} /><span>{timeDisplay(time) || timeDisplay(editorPlaceholders.time)}</span><ChevronRight size={20} /></button>{timeError && <p id={`${labelId}-time-error`} className="editor-field-error" role="status">{timeError}</p>}</div>
    <BottomSheet open={open} onOpenChange={changeOpen} title="소중한 날을 정해요" description="함께할 날짜와 시간을 선택해 주세요." panel="editor" className="wedding-picker-sheet" footer={<Button type="button" size="lg" className="wedding-picker-confirm" onClick={confirm}>이 일정으로 설정하기</Button>}>
      <section className="wedding-calendar-section" aria-label="예식 날짜 선택">
        <div className="wedding-calendar-navigation"><button type="button" className="wedding-month-title" onClick={() => { setYearInput(String(monthView.year)); setYearView(value => !value) }} aria-expanded={yearView} aria-controls={`${labelId}-month-options`}><span aria-live="polite">{monthLabel}</span><ChevronDown size={20} className={yearView ? 'is-open' : ''} /></button><Button type="button" variant="ghost" size="icon" className="icon-button wedding-month-arrow" aria-label="이전 달" onClick={() => moveMonth(-1)} disabled={monthView.year === 1 && monthView.month === 1}><ChevronLeft size={24} /></Button><Button type="button" variant="ghost" size="icon" className="icon-button wedding-month-arrow" aria-label="다음 달" onClick={() => moveMonth(1)} disabled={monthView.year === 9999 && monthView.month === 12}><ChevronRight size={24} /></Button></div>
        {yearView ? <div id={`${labelId}-month-options`} className="wedding-month-options"><label className="wedding-year-label" htmlFor={`${labelId}-year`}>연도</label><div className="wedding-year-input-row"><Button type="button" variant="ghost" size="icon" className="icon-button wedding-year-step" aria-label="이전 연도" disabled={!yearValid || yearNumber === 1} onClick={() => setYearInput(String(yearNumber - 1))}><ChevronLeft size={24} /></Button><div><Input id={`${labelId}-year`} type="number" inputMode="numeric" min={1} max={9999} step={1} value={yearInput} placeholder={editorPlaceholders.date.slice(0, 4)} onChange={event => setYearInput(event.target.value)} className="wedding-year-input" aria-invalid={!yearValid} aria-describedby={!yearValid ? `${labelId}-year-hint` : undefined} /><span>년</span></div><Button type="button" variant="ghost" size="icon" className="icon-button wedding-year-step" aria-label="다음 연도" disabled={!yearValid || yearNumber === 9999} onClick={() => setYearInput(String(yearNumber + 1))}><ChevronRight size={24} /></Button></div>{!yearValid && <p id={`${labelId}-year-hint`} className="wedding-year-error" role="status">1년부터 9999년 사이로 입력해 주세요.</p>}<div className="wedding-month-grid">{Array.from({ length: 12 }, (_, index) => index + 1).map(month => <button key={month} type="button" disabled={!yearValid} className={monthView.year === yearNumber && monthView.month === month ? 'is-current' : ''} onClick={() => chooseMonth(month)}>{month}월</button>)}</div></div> : <div ref={calendar} className="wedding-calendar-grid" role="grid" aria-label={monthLabel} aria-describedby={`${labelId}-calendar-help`}><div className="wedding-calendar-weekdays" role="row">{weekdays.map((weekday, index) => <span key={weekday} role="columnheader" aria-label={`${weekday}요일`} className={index === 0 ? 'is-sunday' : index === 6 ? 'is-saturday' : ''}>{weekday}</span>)}</div>{Array.from({ length: 6 }, (_, row) => <div className="wedding-calendar-week" role="row" key={row}>{cells.slice(row * 7, row * 7 + 7).map((cell, column) => {
          const value = cell ? formatCalendarDate(cell) : ''
          const selected = !!value && draftDate === value
          return <div key={value || `empty-${column}`} role="gridcell" aria-selected={selected} className="wedding-calendar-cell">{cell && <button type="button" data-calendar-date={value} tabIndex={cursor === value ? 0 : -1} onFocus={() => setCursor(value)} onKeyDown={event => onDayKey(event, value)} onClick={() => selectDay(value)} aria-label={dateDisplay(value)} aria-current={value === today ? 'date' : undefined} className={`wedding-calendar-day ${selected ? 'is-selected' : ''} ${cell.month !== monthView.month ? 'is-outside-month' : ''} ${column === 0 ? 'is-sunday' : column === 6 ? 'is-saturday' : ''} ${value === today ? 'is-today' : ''}`}><span>{cell.day}</span>{value === today && <i aria-hidden="true" />}</button>}</div>
        })}</div>)}</div>}
        <p id={`${labelId}-calendar-help`} className="sr-only">방향키로 날짜를 이동해요. Page Up과 Page Down으로 월을, Shift와 함께 누르면 연도를 바꿔요. Home과 End로 주의 처음과 끝으로 이동해요. Enter나 스페이스로 날짜를 선택해요.</p>
        <div className="wedding-date-summary"><span>{draftDate ? dateDisplay(draftDate) : '날짜를 선택해 주세요'}</span>{draftDate && <button type="button" onClick={() => setDraftDate('')}>날짜 지우기</button>}</div>
        {draftDate && draftDate < today && <p className="wedding-past-warning" role="status">지난 날짜를 선택했어요. 날짜가 맞는지 확인해 주세요.</p>}
      </section>
      <section ref={timeSection} className="wedding-time-section" aria-labelledby={`${labelId}-time-title`}><div className="wedding-time-heading"><h3 id={`${labelId}-time-title`}>시작 시간</h3>{hour !== null && <button type="button" onClick={() => { setHour(null); setMinute(0) }}>시간 지우기</button>}</div><div className="wedding-time-controls"><div className="wedding-period-control" role="group" aria-label="오전 또는 오후"><button type="button" aria-pressed={period === 'am'} className={period === 'am' ? 'is-selected' : ''} onClick={() => setPeriod('am')}>오전</button><button type="button" aria-pressed={period === 'pm'} className={period === 'pm' ? 'is-selected' : ''} onClick={() => setPeriod('pm')}>오후</button></div><TimeSelect label="시" value={hour} onChange={value => setHour(value)} triggerRef={hourTrigger} options={Array.from({ length: 12 }, (_, index) => index + 1)} /><span className="wedding-time-colon" aria-hidden="true">:</span><TimeSelect label="분" value={minute} onChange={value => setMinute(value ?? 0)} options={Array.from({ length: 60 }, (_, index) => index)} /></div><div className="wedding-quick-minutes"><span>빠른 선택</span>{[0, 30].map(value => <button key={value} type="button" className={minute === value ? 'is-selected' : ''} aria-pressed={minute === value} onClick={() => setMinute(value)}>{String(value).padStart(2, '0')}분</button>)}<span className="wedding-selected-time" aria-live="polite">{draftTime ? timeDisplay(draftTime) : '시간 미선택'}</span></div><p className="wedding-picker-hint">한국 시간 기준이에요. 비워 두고 나중에 정해도 돼요.</p></section>
    </BottomSheet>
  </div>
}

function TimeSelect({ label, value, onChange, options, triggerRef }: { label: string; value: number | null; onChange: (value: number | null) => void; options: number[]; triggerRef?: { current: HTMLButtonElement | null } }) {
  const items = options.map(option => ({ value: option, label: `${String(option).padStart(2, '0')}${label}` }))
  const example = timeToParts(editorPlaceholders.time)
  const placeholder = `${String(label === '시' ? example.hour : example.minute).padStart(2, '0')}${label}`
  return <SelectPrimitive.Root value={value} onValueChange={onChange} items={items}><SelectPrimitive.Trigger ref={triggerRef} className="wedding-time-select" aria-label={`${label === '시' ? '시작 시' : '시작 분'} 선택`}><SelectPrimitive.Value placeholder={placeholder} /><SelectPrimitive.Icon><ChevronDown size={16} /></SelectPrimitive.Icon></SelectPrimitive.Trigger><SelectPrimitive.Portal><SelectPrimitive.Positioner className="wedding-time-select-positioner" sideOffset={7} alignItemWithTrigger={false}><SelectPrimitive.Popup className="wedding-time-select-popup"><SelectPrimitive.List>{items.map(item => <SelectPrimitive.Item key={item.value} value={item.value} className="wedding-time-select-option"><SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText><SelectPrimitive.ItemIndicator><Check size={16} /></SelectPrimitive.ItemIndicator></SelectPrimitive.Item>)}</SelectPrimitive.List></SelectPrimitive.Popup></SelectPrimitive.Positioner></SelectPrimitive.Portal></SelectPrimitive.Root>
}
