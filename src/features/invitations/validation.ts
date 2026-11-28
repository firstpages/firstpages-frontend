import { MAX_GALLERY_PHOTOS } from './photo-limits'
import type { InvitationContent } from './types'
import { templates, fontOptions } from '@/features/templates/catalog'
import { normalizeInvitationContent } from './normalization'
import { contactPhoneHref } from '@/features/invitation/invitation-contacts'
import { INTERVIEW_TITLE, isCompleteInterviewItem } from './interview'
export interface ValidationIssue { section: string; field: string; message: string }
/** Complete checks are for publication; false checks supplied values without requiring completion. */
export function validateContent(c: InvitationContent, complete: boolean, options: { enabledOnly?: boolean } = {}): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const checks = (enabled: boolean) => !(options.enabledOnly ?? complete) || enabled
  const add = (section: string, field: string, message: string) => issues.push({ section, field, message })
  const max = (section: string, field: string, value: string, limit: number) => { if (value.length > limit) add(section, field, `${limit}자 이내로 입력해 주세요.`) }
  max('basic', 'managementTitle', c.managementTitle, 50)
  for (const field of ['groomName', 'brideName'] as const) { max('basic', field, c[field], 30); if (complete && !c[field].trim()) add('basic', field, `${field === 'groomName' ? '신랑' : '신부'} 이름을 입력해 주세요.`) }
  if ((complete || c.date) && (!/^\d{4}-\d{2}-\d{2}$/.test(c.date) || Number.isNaN(Date.parse(c.date)) || new Date(`${c.date}T00:00:00Z`).toISOString().slice(0, 10) !== c.date)) add('basic', 'date', '예식 날짜를 확인해 주세요.')
  if ((complete || c.time) && !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time)) add('basic', 'time', '예식 시작 시간을 확인해 주세요.')
  max('venue', 'venueName', c.venueName, 100); max('venue', 'hall', c.hall, 100)
  if (complete && !c.venueName.trim()) add('venue', 'venueName', '예식장 이름을 입력해 주세요.')
  if (complete && (!c.address.trim() || !c.locationConfirmed || c.lat == null || c.lng == null || !Number.isFinite(c.lat) || !Number.isFinite(c.lng) || Math.abs(c.lat) > 90 || Math.abs(c.lng) > 180)) add('venue', 'address', '예식장 주소와 지도 위치를 확인해 주세요.')
  if (!complete && ((c.lat !== null && (!Number.isFinite(c.lat) || Math.abs(c.lat) > 90)) || (c.lng !== null && (!Number.isFinite(c.lng) || Math.abs(c.lng) > 180)))) add('venue', 'address', '예식장 주소와 지도 위치를 확인해 주세요.')
  if (checks(c.greeting.enabled)) {
    max('photos', 'greetingTitle', c.greeting.title, 50); max('photos', 'greetingBody', c.greeting.body, 1000)
  }
  if (complete && c.greeting.enabled && (c.greeting.title.trim() || c.greeting.body.trim())) {
    if (!c.greeting.title.trim()) add('photos', 'greetingTitle', '표시할 인사말 제목을 입력해 주세요.')
    if (!c.greeting.body.trim()) add('photos', 'greetingBody', '표시할 인사말 내용을 입력해 주세요.')
  }
  if (c.gallery.length > MAX_GALLERY_PHOTOS) add('photos', 'gallery', `갤러리 사진은 최대 ${MAX_GALLERY_PHOTOS}장이에요.`)
  if ([...(checks(c.galleryEnabled) ? c.gallery : []), ...(c.heroPhoto ? [c.heroPhoto] : [])].some(p => p.status !== 'ready')) add('photos', 'gallery', '처리 중이거나 실패한 사진을 다시 확인해 주세요.')
  if (checks(c.transport.enabled)) for (const key of ['transit', 'parking', 'shuttle'] as const) max('venue', key, c.transport[key], 1000)
  if (c.notices.length > 3) add('venue', 'notices', '추가 안내는 최대 3개예요.')
  if (checks(c.noticesEnabled)) c.notices.forEach(n => {
    max('venue', 'noticeTitle', n.title, 50); max('venue', 'noticeBody', n.body, 1000)
    if (complete && c.noticesEnabled && (!n.title.trim() || !n.body.trim())) add('venue', n.id, '추가 안내의 제목과 내용을 모두 입력해 주세요.')
  })
  for (const side of ['groom', 'bride']) {
    if (c.parents.filter(p => p.side === side).length > 2) add('contacts', 'parents', '혼주는 각 측 최대 2명이에요.')
    if (c.accounts.filter(a => a.side === side).length > 3) add('accounts', 'accounts', '계좌는 각 측 최대 3개예요.')
  }
  if (checks(c.parentsEnabled)) for (const parent of c.parents) {
    if (parent.phone.trim() && !contactPhoneHref(parent.phone)) add('contacts', parent.id, '전화번호 형식을 확인해 주세요.')
    if (complete && (!parent.name.trim() || !parent.relation.trim())) add('contacts', parent.id, '추가한 혼주의 관계와 이름을 입력해 주세요.')
  }
  if (checks(c.contactsEnabled)) for (const contact of c.contacts) {
    if (contact.phone.trim() && !contactPhoneHref(contact.phone)) add('contacts', contact.id, '전화번호 형식을 확인해 주세요.')
  }
  if (checks(c.accountsEnabled)) for (const a of c.accounts) {
    if (a.number && (!/^[\d -]{5,30}$/.test(a.number) || !/\d/.test(a.number))) add('accounts', a.id, '계좌번호는 숫자와 하이픈으로 입력해 주세요.')
    if (complete && c.accountsEnabled && [a.relation, a.bank, a.number, a.holder].some(v => !v.trim())) add('accounts', a.id, '추가한 계좌의 관계·은행·계좌번호·예금주를 모두 입력해 주세요.')
  }
  if (c.interview.items.length > 10) add('interview', 'items', '인터뷰 질문은 최대 10개예요.')
  if (checks(c.interview.enabled)) for (const item of c.interview.items) {
    max('interview', item.id, item.question, 100); max('interview', item.id, item.groomAnswer, 1000); max('interview', item.id, item.brideAnswer, 1000)
    if (complete && !isCompleteInterviewItem(item)) add('interview', item.id, '인터뷰 질문과 두 사람의 답변을 모두 입력해 주세요.')
  }
  if (checks(c.rsvp.enabled)) {
    max('rsvp', 'rsvpTitle', c.rsvp.title, 50); max('rsvp', 'rsvpDescription', c.rsvp.description, 300)
  }
  if (complete && c.rsvp.enabled) {
    if (!c.rsvp.title.trim()) add('rsvp', 'rsvpTitle', '참석 여부 응답의 제목을 입력해 주세요.')
    if (!c.rsvp.description.trim()) add('rsvp', 'rsvpDescription', '참석 여부 응답의 안내 문구를 입력해 주세요.')
  }
  if (complete && c.guestbookEnabled && !c.guestbookPhoto) add('guestbook', 'guestbookPhoto', '방명록에 표시할 사진을 한 장 추가해 주세요.')
  if (checks(c.guestbookEnabled) && c.guestbookPhoto && c.guestbookPhoto.status !== 'ready') add('guestbook', 'guestbookPhoto', '방명록 사진의 처리가 끝났는지 확인해 주세요.')
  max('design', 'shareTitle', c.shareTitle, 60); max('design', 'shareDescription', c.shareDescription, 120)
  const template = templates.find(t => t.id === c.templateId && t.version === c.templateVersion)
  if (!template) add('design', 'templateId', '사용 가능한 디자인을 선택해 주세요.')
  if (!fontOptions.some(f => f.id === c.font)) add('design', 'font', '지원하는 글꼴을 선택해 주세요.')
  if (template && c.accent.toLowerCase() !== template.accent.toLowerCase()) add('design', 'accent', '선택한 템플릿의 색상으로 적용해 주세요.')
  return issues
}

/** Drafts validate supplied input; publication requires complete public fields. Management titles may stay empty. */
export function validateInvitationSave(content: InvitationContent, publish: boolean): ValidationIssue[] {
  return validateContent(content, publish, { enabledOnly: true })
}
export function sanitizePublicContent(source: InvitationContent): InvitationContent {
  const c = normalizeInvitationContent(source)
  c.managementTitle = ''
  c.parents = c.parentsEnabled ? c.parents.map(parent => ({
    ...parent,
    phone: parent.public && contactPhoneHref(parent.phone) ? parent.phone.trim() : '',
  })) : []
  c.contacts = c.contactsEnabled ? c.contacts.filter(contact => contact.public && contactPhoneHref(contact.phone)) : []
  if (!c.accountsEnabled) c.accounts = []
  if (!c.galleryEnabled) c.gallery = []
  if (!c.greeting.enabled || !c.greeting.title.trim() || !c.greeting.body.trim()) c.greeting = { enabled: false, title: '', body: '' }
  const interviews = c.interview.enabled ? c.interview.items.filter(isCompleteInterviewItem) : []
  c.interview = { enabled: interviews.length > 0, title: INTERVIEW_TITLE, items: interviews }
  if (!c.rsvp.enabled) c.rsvp = { enabled: false, title: '', description: '' }
  if (!c.guestbookEnabled) c.guestbookPhoto = null
  if (!c.transport.enabled) c.transport = { enabled: false, transit: '', parking: '', shuttle: '' }
  c.notices = c.noticesEnabled ? c.notices.filter(n => n.title.trim() && n.body.trim()) : []
  return c
}
