import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { getWeddingCountdown, getWeddingDaysUntil } from './wedding-countdown'

export function WeddingCountdown({ date, time, groom, bride }: { date: string; time: string; groom: string; bride: string }) {
  const [now, setNow] = useState(() => Date.now())
  const countdown = getWeddingCountdown(date, time, now)
  const daysUntil = getWeddingDaysUntil(date, now) ?? 0
  const hasTime = countdown !== null

  useEffect(() => {
    if (!hasTime) return
    // Recalculate from the clock, including after a background tab or bfcache return.
    const refresh = () => { if (!document.hidden) setNow(Date.now()) }
    const interval = window.setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [hasTime])

  if (!countdown) return <div className="inv-countdown"><p className="inv-countdown-caption">예식 시간을 정하면 남은 시간을 확인할 수 있어요.</p></div>
  if (countdown.phase !== 'upcoming') return <div className="inv-countdown inv-countdown-celebration">
    <Heart size={20} aria-hidden="true" />
    <p>{countdown.phase === 'today' ? '오늘, 두 사람이 하나가 되는 날' : `${groom} · ${bride}, 함께하는 날들`}</p>
    <p className="inv-countdown-caption">{countdown.phase === 'today' ? '소중한 시작을 함께 축하해 주세요.' : '소중한 날을 함께해 주셔서 고마워요.'}</p>
  </div>

  const units = [
    { label: '일', display: 'DAYS', value: String(countdown.days).padStart(2, '0') },
    { label: '시간', display: 'HOUR', value: String(countdown.hours).padStart(2, '0') },
    { label: '분', display: 'MIN', value: String(countdown.minutes).padStart(2, '0') },
    { label: '초', display: 'SEC', value: String(countdown.seconds).padStart(2, '0') },
  ]
  return <div className="inv-countdown">
    <dl className="inv-countdown-clock" role="timer" aria-live="off" aria-label="결혼식까지 남은 시간">
      {units.map(unit => <div key={unit.label}><dt><span lang="en" aria-hidden="true">{unit.display}</span><span className="sr-only">{unit.label}</span></dt><dd className={unit.value.length > 4 ? 'inv-countdown-long' : undefined}>{unit.value}</dd></div>)}
    </dl>
    <p className="inv-countdown-message">{groom}<Heart size={12} fill="currentColor" strokeWidth={0} aria-hidden="true" /><span className="sr-only"> 그리고 </span>{bride}의 결혼식이 {daysUntil === 0 ? <><strong>오늘</strong> 열려요.</> : <><strong>{daysUntil.toLocaleString()}일</strong> 남았어요.</>}</p>
  </div>
}
