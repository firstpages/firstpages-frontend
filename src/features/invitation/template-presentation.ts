import type { InvitationContent, Template } from '@/features/invitations/types'
import type { CSSProperties } from 'react'
import { fontFamily } from '@/features/templates/fonts'
import { templatePapers } from '@/features/templates/paper'

export interface WeddingDateDisplay { shortDate: string; fullDate: string; time: string; calendarTitle: string }
export interface TemplateHeroProps {
  template: Template
  content: InvitationContent
  groom: string
  bride: string
  date: WeddingDateDisplay
  preview?: boolean
}

export function templateStyle(template: Template, font: string): CSSProperties {
  const paper = templatePapers[template.paper ?? 'white']
  const texturedNote = template.id === 'paper-cover' || template.id === 'heart-note'
  return {
    '--inv-bg': template.background,
    '--inv-surface': template.palette?.surface ?? '#FFFFFF',
    '--inv-paper-image': `url("${texturedNote ? '/images/paper/paper-cover-review-v1.png' : paper.image}")`,
    '--inv-paper-size': texturedNote ? 'var(--inv-paper-review-size)' : 'var(--inv-paper-texture-size)',
    ...(template.id === 'heart-note' ? { '--inv-paper-texture-strength': 'var(--inv-heart-note-grain-strength)' } : {}),
    ...(template.id === 'paper-cover' ? { '--inv-paper-texture-strength': 'var(--inv-paper-review-strength)' } : {}),
    '--inv-text': template.palette?.text ?? '#3F3B36',
    '--inv-muted': template.palette?.muted ?? '#756E65',
    '--inv-line': template.palette?.line ?? '#E7E3DD',
    '--inv-accent': template.accent,
    '--inv-on-accent': template.palette?.onAccent ?? '#FFFFFF',
    '--inv-font': fontFamily(font),
  } as CSSProperties
}

export function templateSurfaceStyle(template: Template, font: string): CSSProperties {
  return { ...templateStyle(template, font), backgroundColor: template.background, '--scroll-fade-background': template.background } as CSSProperties
}

export function formatWeddingDate(date: string, time: string): WeddingDateDisplay {
  if (!date) return { shortDate: '', fullDate: '', time: '', calendarTitle: '' }
  const parsed = new Date(`${date}T${time || '00:00'}:00+09:00`)
  if (Number.isNaN(parsed.valueOf())) return { shortDate: '', fullDate: '', time: '', calendarTitle: '' }
  const [year, month, day] = date.split('-').map(Number)
  return {
    shortDate: `${year}. ${String(month).padStart(2, '0')}. ${String(day).padStart(2, '0')}`,
    fullDate: new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }).format(parsed),
    time: time ? new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Seoul' }).format(parsed) : '',
    calendarTitle: `${year}년 ${month}월`,
  }
}
