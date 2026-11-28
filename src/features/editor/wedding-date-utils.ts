export type CalendarDate = { year: number; month: number; day: number }
export const weekdays = ['일', '월', '화', '수', '목', '금', '토']

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

export function parseCalendarDate(value: string): CalendarDate | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  return year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month) ? { year, month, day } : null
}

export function formatCalendarDate({ year, month, day }: CalendarDate): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function asUtcDate(value: CalendarDate): Date {
  const date = new Date(0)
  date.setUTCFullYear(value.year, value.month - 1, value.day)
  date.setUTCHours(0, 0, 0, 0)
  return date
}

export function weekdayOfDate(value: string): number {
  const date = parseCalendarDate(value)
  return date ? asUtcDate(date).getUTCDay() : 0
}

export function shiftCalendarDays(value: string, amount: number): string {
  const parsed = parseCalendarDate(value)
  if (!parsed) return value
  const date = asUtcDate(parsed)
  date.setUTCDate(date.getUTCDate() + amount)
  const year = date.getUTCFullYear()
  if (year < 1) return '0001-01-01'
  if (year > 9999) return '9999-12-31'
  return formatCalendarDate({ year, month: date.getUTCMonth() + 1, day: date.getUTCDate() })
}

export function shiftCalendarMonths(value: string, amount: number): string {
  const parsed = parseCalendarDate(value)
  if (!parsed) return value
  const index = Math.max(0, Math.min(9999 * 12 - 1, (parsed.year - 1) * 12 + parsed.month - 1 + amount))
  const year = Math.floor(index / 12) + 1
  const month = index % 12 + 1
  return formatCalendarDate({ year, month, day: Math.min(parsed.day, daysInMonth(year, month)) })
}

export function calendarMonthCells(year: number, month: number): (CalendarDate | null)[] {
  const first = asUtcDate({ year, month, day: 1 })
  const offset = first.getUTCDay()
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first)
    date.setUTCDate(index - offset + 1)
    const cellYear = date.getUTCFullYear()
    return cellYear < 1 || cellYear > 9999 ? null : { year: cellYear, month: date.getUTCMonth() + 1, day: date.getUTCDate() }
  })
}

export function todayInSeoul(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const part = (type: string) => parts.find(item => item.type === type)?.value || ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function dateDisplay(value: string): string {
  const parsed = parseCalendarDate(value)
  return parsed ? `${parsed.year}년 ${parsed.month}월 ${parsed.day}일 (${weekdays[weekdayOfDate(value)]})` : ''
}

export function timeDisplay(value: string): string {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return ''
  const [hour, minute] = value.split(':').map(Number)
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${String(minute).padStart(2, '0')}`
}

export function timeToParts(value: string): { period: 'am' | 'pm'; hour: number | null; minute: number } {
  if (!timeDisplay(value)) return { period: 'pm', hour: null, minute: 0 }
  const [hour, minute] = value.split(':').map(Number)
  return { period: hour >= 12 ? 'pm' : 'am', hour: hour % 12 || 12, minute }
}

export function partsToTime(period: 'am' | 'pm', hour: number | null, minute: number): string {
  return hour === null ? '' : `${String(hour % 12 + (period === 'pm' ? 12 : 0)).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}
