const SECOND = 1000
const DAY = 86400
const KOREA_OFFSET = 9 * 3600 * SECOND

function weddingTimestamp(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null
  const target = Date.parse(`${date}T${time}:00+09:00`)
  if (!Number.isFinite(target) || new Date(target + KOREA_OFFSET).toISOString().slice(0, 10) !== date) return null
  return target
}

/** The written D-day changes at Korean midnight, independently of the ceremony's hour. */
export function getWeddingDaysUntil(date: string, now: number) {
  const target = weddingTimestamp(date, '00:00')
  if (target === null || !Number.isFinite(now)) return null
  const koreanDay = (timestamp: number) => Math.floor((timestamp + KOREA_OFFSET) / (DAY * SECOND))
  return Math.max(0, koreanDay(target) - koreanDay(now))
}

/** Invitation dates and times always refer to the ceremony's Korean local time. */
export function getWeddingCountdown(date: string, time: string, now: number) {
  const target = weddingTimestamp(date, time)
  if (target === null || !Number.isFinite(now)) return null

  const total = Math.max(0, Math.ceil((target - now) / SECOND))
  const endOfDay = Date.parse(`${date}T23:59:59.999+09:00`)
  const phase = now < target ? 'upcoming' : now <= endOfDay ? 'today' : 'past'
  return {
    phase,
    days: Math.floor(total / DAY),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  }
}
