import type { GuestbookEntry, Invitation, InvitationContent, RsvpEntry, RsvpInput, User } from '@/features/invitations/types'
import { createEmptyContent, sampleContent, templates } from '@/features/templates/catalog'
import { sanitizePublicContent, validateContent, validateInvitationSave } from '@/features/invitations/validation'
import { normalizeInvitationContent } from '@/features/invitations/normalization'
import type { AuthIntent } from '@/features/auth/flow'
import { localDestination } from '@/features/auth/flow'
import { normalizeGuestbookEntry, normalizeRsvpEntry } from '@/features/responses/response-data'
import { createCompleteSample, type CompleteSamplePhotoBatch } from '@/features/invitations/complete-sample'
import { createCompletePreviewContent } from '@/features/templates/complete-preview'
import { applyFontReview, type FontReviewData } from '@/features/invitations/font-review'

const KEY = 'firstpage-demo-v1'
interface Database { user: User | null; demoProfile?: User; publishedExamples?: Record<string, string>; publishedTemplateExamples?: Record<string, Record<string, string>>; publishedTemplateExampleBatches?: Record<string, Record<string, Record<string, string>>>; authContinuations?: Record<string, { userId: string; destination: string }>; invitations: Invitation[]; favorites: Record<string, string[]>; responses: RsvpEntry[]; guestbook: GuestbookEntry[] }
let verifiedUser: User | null = null
const blank = (): Database => ({ user: null, invitations: [], favorites: {}, responses: [], guestbook: [] })
function read(): Database {
  const raw = localStorage.getItem(KEY)
  if (!raw) return { ...blank(), user: verifiedUser }
  try {
    const data = JSON.parse(raw) as Database & FontReviewData & { deletedGuestbookRequests?: unknown }
    if (!Array.isArray(data.invitations) || !Array.isArray(data.responses) || !Array.isArray(data.guestbook) || !data.favorites) throw new Error()
    let migrated = import.meta.env.DEV && applyFontReview(data)
    for (const invitation of data.invitations) {
      // CLOSED was a legacy third state. Keep the latest draft and remove only its public copy.
      if ((invitation.status as string) === 'CLOSED') {
        invitation.status = 'DRAFT'
        migrated = true
      }
      if (invitation.status === 'DRAFT' && invitation.published) {
        invitation.published = null
        migrated = true
      }
      localStorage.removeItem(`firstpage-rsvp-${invitation.id}`)
      invitation.content.templateVersion ??= 1
      invitation.content = normalizeInvitationContent(invitation.content)
      if (invitation.published) {
        invitation.published.templateVersion ??= 1
        invitation.published = normalizeInvitationContent(invitation.published)
      }
      if (import.meta.env.DEV && refreshLegacyReviewSample(data, invitation)) migrated = true
    }
    data.responses = data.responses.map(normalizeRsvpEntry)
    data.guestbook = data.guestbook.map(normalizeGuestbookEntry)
    delete data.deletedGuestbookRequests
    // Browser data may restore a demo, never a claimed social identity.
    if (data.user?.provider !== 'demo') data.user = null
    if (verifiedUser) data.user = { ...verifiedUser }
    if (migrated) {
      try { localStorage.setItem(KEY, JSON.stringify({ ...data, user: data.user?.provider === 'demo' ? data.user : null })) }
      catch { /* A read-only storage environment can still display the normalized drafts. */ }
    }
    return data
  } catch { throw new Error('데모 저장 내용을 읽지 못했어요. 브라우저 저장 공간을 확인한 뒤 다시 시도해 주세요.') }
}

function refreshLegacyReviewSample(data: Database, invitation: Invitation) {
  if (invitation.status !== 'PUBLISHED' || invitation.version !== 1 || !invitation.published) return false
  const { id, ownerId, content } = invitation
  const isTrackedSample = id === 'firstpage-complete-invitation'
    || data.publishedExamples?.[ownerId] === id
    || Object.values(data.publishedTemplateExamples?.[ownerId] ?? {}).includes(id)
    || Object.values(data.publishedTemplateExampleBatches?.[ownerId] ?? {}).some(batch => Object.values(batch).includes(id))
  if (!isTrackedSample) return false

  const hasLegacyContact = content.contacts.some(person => person.id === 'complete-groom' && person.phone === '010-0000-0000')
  const hasLegacyAccount = content.accounts.some(account => account.id.startsWith('complete-account-') && account.bank === '견본은행' && account.number === '000-0000-0000')
  if (!hasLegacyContact && !hasLegacyAccount) return false

  const refreshed = createCompletePreviewContent(content)
  if (validateContent(refreshed, true).length) return false
  invitation.content = refreshed
  invitation.published = structuredClone(refreshed)
  invitation.version++
  invitation.updatedAt = new Date().toISOString()
  return true
}
let database: Database
let storageError = ''
try { database = read() } catch (error) { database = blank(); storageError = error instanceof Error ? error.message : '저장 공간을 사용할 수 없어요.' }
const listeners = new Set<() => void>()
function emit() { listeners.forEach(fn => fn()) }
export const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const getSnapshot = () => database
export const getStorageError = () => storageError
export function setVerifiedUser(user: User | null) {
  verifiedUser = user?.provider === 'kakao' ? { ...user } : null
  // Server identity must be adopted/cleared even when local studio storage is unavailable.
  let next = { ...database, user: verifiedUser }
  try {
    next = read(); next.user = verifiedUser
    localStorage.setItem(KEY, JSON.stringify({ ...next, user: null }))
    storageError = ''
  } catch (error) { storageError = error instanceof Error ? error.message : '저장 공간을 사용할 수 없어요.' }
  database = next; emit()
}
window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) { try { database = read(); storageError = '' } catch (error) { storageError = error instanceof Error ? error.message : '저장 내용을 다시 불러오지 못했어요.' } emit() } })
function mutate<T>(fn: (db: Database) => T): T {
  const next = read()
  const result = fn(next)
  try { localStorage.setItem(KEY, JSON.stringify({ ...next, user: next.user?.provider === 'demo' ? next.user : null })) } catch { throw new Error('저장 공간이 부족하거나 차단되었어요. 사진 용량을 줄이거나 저장 권한을 확인한 뒤 다시 시도해 주세요.') }
  database = next; storageError = ''; emit(); return result
}
const pause = () => new Promise<void>(resolve => setTimeout(resolve, 180))
const id = () => crypto.randomUUID()
function own(db: Database, invitationId: string) {
  const invitation = db.invitations.find(i => i.id === invitationId)
  if (!db.user || !invitation || invitation.ownerId !== db.user.id) throw new Error('이 청첩장에 접근할 수 없어요. 로그인과 소유권을 확인해 주세요.')
  return invitation
}
function active(db: Database, invitationId: string, section: 'rsvp' | 'guestbook') {
  const invitation = db.invitations.find(i => i.id === invitationId && i.status === 'PUBLISHED')
  if (!invitation?.published || !(section === 'rsvp' ? invitation.published.rsvp.enabled : invitation.published.guestbookEnabled)) throw new Error('지금은 응답을 받지 않는 청첩장이에요.')
  return invitation
}
const publicBook = ({ id: entryId, invitationId, name, message, createdAt }: GuestbookEntry): GuestbookEntry => ({ id: entryId, invitationId, name, message, createdAt })
const requests = new Map<string, number[]>()
function limit(key: string, maximum = 3, windowMs = 60000) {
  const now = Date.now(); const recent = (requests.get(key) ?? []).filter(t => now - t < windowMs)
  if (recent.length >= maximum) throw new Error(`요청이 잠시 많아졌어요. ${Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000))}초 후 다시 시도해 주세요.`)
  requests.set(key, [...recent, now])
}
let creation: Promise<Invitation> | null = null
export const mockApi = {
  ensurePublishedTemplateExamples(photoBatch?: CompleteSamplePhotoBatch) {
    if (!import.meta.env.DEV || !database.user) return
    const available = templates.filter(template => template.active)
    const previous = photoBatch
      ? database.publishedTemplateExampleBatches?.[database.user.id]?.[photoBatch.id]
      : database.publishedTemplateExamples?.[database.user.id]
    if (previous && available.every(template => previous[template.id])) return available.map(template => previous[template.id])
    return mutate(db => {
      if (!db.user) throw new Error('로그인이 필요해요.')
      const ownerId = db.user.id
      const records = { ...(photoBatch ? db.publishedTemplateExampleBatches?.[ownerId]?.[photoBatch.id] : db.publishedTemplateExamples?.[ownerId]) }
      const samples: ReturnType<typeof createCompleteSample>[] = []
      for (const template of available) {
        // Keep the marker even after the owner closes or deletes a review sample.
        if (records[template.id]) continue
        const legacy = !photoBatch && db.invitations.find(invitation =>
          (invitation.id === db.publishedExamples?.[ownerId] || invitation.id === 'firstpage-complete-invitation') &&
          invitation.ownerId === ownerId && invitation.status === 'PUBLISHED' &&
          invitation.content.templateId === template.id && invitation.content.templateVersion === template.version &&
          invitation.published?.templateId === template.id && invitation.published.templateVersion === template.version &&
          validateContent(invitation.content, true).length === 0 && validateContent(invitation.published, true).length === 0,
        )
        if (legacy) { records[template.id] = legacy.id; continue }
        const photos = photoBatch?.photosByTemplate[template.id] ?? undefined
        if (photoBatch && !Object.hasOwn(photoBatch.photosByTemplate, template.id)) throw new Error('완성본에 사용할 사진을 확인해 주세요.')
        const sample = createCompleteSample({ ownerId, invitationId: id(), publicId: id(), template, photos, titleLabel: photoBatch?.titleLabel })
        const issues = validateContent(sample.invitation.content, true)
        if (issues.length) throw new Error(issues[0].message)
        records[template.id] = sample.invitation.id
        samples.push(sample)
      }
      db.invitations.unshift(...samples.map(sample => sample.invitation))
      db.guestbook.push(...samples.flatMap(sample => sample.guestbook))
      db.responses.push(...samples.flatMap(sample => sample.responses))
      if (photoBatch) {
        db.publishedTemplateExampleBatches = {
          ...db.publishedTemplateExampleBatches,
          [ownerId]: { ...db.publishedTemplateExampleBatches?.[ownerId], [photoBatch.id]: records },
        }
      } else db.publishedTemplateExamples = { ...db.publishedTemplateExamples, [ownerId]: records }
      if (!photoBatch && !db.publishedExamples?.[ownerId] && records[sampleContent.templateId]) {
        db.publishedExamples = { ...db.publishedExamples, [ownerId]: records[sampleContent.templateId] }
      }
      return available.map(template => records[template.id])
    })
  },
  keepOnlyReviewSamples(sampleIds: readonly string[]) {
    if (!import.meta.env.DEV) return 0
    const ownerId = database.user?.id
    const keep = new Set(sampleIds)
    if (!ownerId || keep.size !== 6 || !sampleIds.every(id => database.invitations.some(item => item.id === id && item.ownerId === ownerId))) {
      throw new Error('견본 6개를 확인한 뒤 다시 시도해 주세요.')
    }
    const removed = new Set(database.invitations.filter(item => item.ownerId === ownerId && !keep.has(item.id)).map(item => item.id))
    if (!removed.size) return 0
    const backup = {
      invitations: database.invitations.filter(item => removed.has(item.id)),
      responses: database.responses.filter(item => removed.has(item.invitationId)),
      guestbook: database.guestbook.filter(item => removed.has(item.invitationId)),
    }
    localStorage.setItem(`firstpage-photo-review-backup-${ownerId}`, JSON.stringify(backup))
    return mutate(db => {
      if (db.user?.id !== ownerId) throw new Error('계정을 다시 확인해 주세요.')
      db.invitations = db.invitations.filter(item => item.ownerId !== ownerId || !removed.has(item.id))
      db.responses = db.responses.filter(item => !removed.has(item.invitationId))
      db.guestbook = db.guestbook.filter(item => !removed.has(item.invitationId))
      return removed.size
    })
  },
  ensurePublishedExample() {
    if (!import.meta.env.DEV || !database.user) return
    const previous = database.publishedExamples?.[database.user.id]
    if (previous) return previous
    return mutate(db => {
      if (!db.user) throw new Error('로그인이 필요해요.')
      const ownerId = db.user.id
      const existing = db.publishedExamples?.[ownerId]
      if (existing) return existing
      // Reuse the earlier example if this account already has it in its library.
      const legacy = db.invitations.find(invitation => invitation.id === 'firstpage-complete-invitation' && invitation.ownerId === ownerId && invitation.status === 'PUBLISHED')
      if (legacy) { db.publishedExamples = { ...db.publishedExamples, [ownerId]: legacy.id }; return legacy.id }
      const sample = createCompleteSample({ ownerId, invitationId: id(), publicId: id() })
      const issues = validateContent(sample.invitation.content, true)
      if (issues.length) throw new Error(issues[0].message)
      db.invitations.unshift(sample.invitation)
      db.guestbook.push(...sample.guestbook)
      db.responses.push(...sample.responses)
      db.publishedExamples = { ...db.publishedExamples, [ownerId]: sample.invitation.id }
      return sample.invitation.id
    })
  },
  async loginDemo(name?: string) {
    await pause()
    verifiedUser = null
    mutate(db => {
      db.user = { id: 'demo-user', name: name?.trim() || db.demoProfile?.name || db.user?.name || '첫장 메이커', provider: 'demo' }
      db.demoProfile = { ...db.user }
      if (!db.invitations.some(i => i.ownerId === 'demo-user') && !localStorage.getItem('firstpage-demo-seeded')) {
        db.invitations.push({ id: id(), ownerId: 'demo-user', publicId: id(), status: 'DRAFT', version: 1, content: structuredClone(sampleContent), published: null, updatedAt: new Date().toISOString() })
      }
    })
    localStorage.setItem('firstpage-demo-seeded', 'true')
  },
  logout() { mutate(db => { db.user = null }); verifiedUser = null },
  async updateProfile(name: string) { await pause(); if (!name.trim() || name.length > 30) throw new Error('표시 이름은 1~30자로 입력해 주세요.'); mutate(db => { if (!db.user) throw new Error('로그인이 필요해요.'); db.user.name = name.trim(); if (db.user.provider === 'demo') db.demoProfile = { ...db.user } }) },
  async resumeAuthIntent(intent: AuthIntent): Promise<string> {
    await pause()
    return mutate(db => {
      if (!db.user) throw new Error('로그인이 필요해요.')
      const completed = db.authContinuations?.[intent.id]
      if (completed?.userId === db.user.id) return completed.destination
      if (intent.favorite && templates.some(template => template.id === intent.favorite && template.active)) {
        db.favorites[db.user.id] = [intent.favorite, ...(db.favorites[db.user.id] ?? []).filter(value => value !== intent.favorite)]
      }
      let destination = localDestination(intent.next)
      if (intent.template && templates.some(template => template.id === intent.template && template.active)) {
        const invitation: Invitation = { id: id(), ownerId: db.user.id, publicId: id(), status: 'DRAFT', version: 1, content: createEmptyContent(intent.template), published: null, updatedAt: new Date().toISOString() }
        db.invitations.unshift(invitation); destination = `/editor/${invitation.id}`
      }
      const entries = Object.entries(db.authContinuations ?? {}).slice(-49)
      db.authContinuations = { ...Object.fromEntries(entries), [intent.id]: { userId: db.user.id, destination } }
      return destination
    })
  },
  async withdraw() { await pause(); mutate(db => { if (!db.user) throw new Error('로그인이 필요해요.'); const ids = db.invitations.filter(i => i.ownerId === db.user!.id).map(i => i.id); db.invitations = db.invitations.filter(i => !ids.includes(i.id)); db.responses = db.responses.filter(r => !ids.includes(r.invitationId)); db.guestbook = db.guestbook.filter(b => !ids.includes(b.invitationId)); delete db.favorites[db.user.id]; if (db.publishedExamples) delete db.publishedExamples[db.user.id]; if (db.publishedTemplateExamples) delete db.publishedTemplateExamples[db.user.id]; if (db.publishedTemplateExampleBatches) delete db.publishedTemplateExampleBatches[db.user.id]; if (db.user.provider === 'demo') delete db.demoProfile; db.user = null }) },
  async setFavorite(templateId: string, desired: boolean) { await pause(); mutate(db => { if (!db.user) throw new Error('로그인이 필요해요.'); if (desired && !templates.some(template => template.id === templateId && template.active)) throw new Error('더 이상 선택할 수 없는 디자인이에요.'); const values = db.favorites[db.user.id] ?? []; db.favorites[db.user.id] = desired ? [templateId, ...values.filter(v => v !== templateId)] : values.filter(v => v !== templateId) }) },
  createInvitation(templateId: string): Promise<Invitation> {
    if (creation) return creation
    creation = (async () => { await pause(); return mutate(db => {
      if (!db.user) throw new Error('로그인이 필요해요.')
      if (!templates.some(t => t.id === templateId && t.active)) throw new Error('사용할 수 없는 디자인이에요.')
      const invitation: Invitation = { id: id(), ownerId: db.user.id, publicId: id(), status: 'DRAFT', version: 1, content: createEmptyContent(templateId), published: null, updatedAt: new Date().toISOString() }
      db.invitations.unshift(invitation); return invitation
    }) })().finally(() => { creation = null })
    return creation
  },
  async saveInvitation(invitationId: string, content: InvitationContent, expectedVersion: number): Promise<Invitation> {
    const normalized = normalizeInvitationContent(content)
    normalized.managementTitle = normalized.managementTitle.trim()
    await pause(); const errors = validateInvitationSave(normalized, false); if (errors.length) throw new Error(errors[0].message)
    return mutate(db => { const invitation = own(db, invitationId); const design = templates.find(template => template.id === normalized.templateId && template.version === normalized.templateVersion); if (design && !design.active && (normalized.templateId !== invitation.content.templateId || normalized.templateVersion !== invitation.content.templateVersion)) throw new Error('더 이상 선택할 수 없는 디자인이에요. 다른 디자인을 선택해 주세요.'); if (invitation.version !== expectedVersion) throw new Error('다른 화면에서 먼저 저장했어요. 최신 내용을 다시 불러온 뒤 시도해 주세요.'); if (invitation.status === 'PUBLISHED') throw new Error('공개 중에는 변경사항 적용으로 저장해 주세요.'); invitation.content = normalized; invitation.version++; invitation.updatedAt = new Date().toISOString(); return invitation })
  },
  async publishInvitation(invitationId: string, content: InvitationContent, expectedVersion: number): Promise<Invitation> {
    const normalized = normalizeInvitationContent(content)
    normalized.managementTitle = normalized.managementTitle.trim()
    await pause(); const errors = validateInvitationSave(normalized, true); if (errors.length) throw new Error(errors[0].message)
    return mutate(db => { const invitation = own(db, invitationId); const design = templates.find(template => template.id === normalized.templateId && template.version === normalized.templateVersion); if (design && !design.active && (normalized.templateId !== invitation.content.templateId || normalized.templateVersion !== invitation.content.templateVersion)) throw new Error('더 이상 선택할 수 없는 디자인이에요. 다른 디자인을 선택해 주세요.'); if (invitation.version !== expectedVersion) throw new Error('다른 화면에서 먼저 저장했어요. 최신 내용을 다시 불러온 뒤 시도해 주세요.'); invitation.content = normalized; invitation.published = structuredClone(normalized); invitation.status = 'PUBLISHED'; invitation.version++; invitation.updatedAt = new Date().toISOString(); return invitation })
  },
  async closeInvitation(invitationId: string) { await pause(); mutate(db => { const invitation = own(db, invitationId); if (invitation.status !== 'PUBLISHED') return; invitation.status = 'DRAFT'; invitation.published = null; invitation.version++; invitation.updatedAt = new Date().toISOString() }) },
  async deleteInvitation(invitationId: string) { await pause(); mutate(db => { own(db, invitationId); db.invitations = db.invitations.filter(i => i.id !== invitationId); db.responses = db.responses.filter(r => r.invitationId !== invitationId); db.guestbook = db.guestbook.filter(b => b.invitationId !== invitationId) }) },
  getPublicInvitation(publicId: string): Invitation | undefined {
    const invitation = database.invitations.find(i => i.publicId === publicId && i.status === 'PUBLISHED' && i.published)
    if (!invitation?.published) return undefined
    const content = sanitizePublicContent(invitation.published)
    return { ...invitation, ownerId: '', content, published: content }
  },
  getGuestbook(invitationId: string): GuestbookEntry[] { try { active(database, invitationId, 'guestbook'); return database.guestbook.filter(b => b.invitationId === invitationId).map(publicBook).reverse() } catch { return [] } },
  async submitRsvp(invitationId: string, input: RsvpInput) {
    await pause()
    if (!input.name.trim() || input.name.trim().length > 20 || !['attending', 'declining'].includes(input.status)) throw new Error('이름과 참석 여부를 확인해 주세요.')
    if (!['groom', 'bride'].includes(input.side)) throw new Error('신랑 측 또는 신부 측 중 한 곳을 선택해 주세요.')
    active(read(), invitationId, 'rsvp'); limit(`rsvp-${invitationId}`)
    mutate(db => { active(db, invitationId, 'rsvp'); db.responses.push({ id: id(), invitationId, name: input.name.trim(), status: input.status, side: input.side, createdAt: new Date().toISOString() }) })
  },
  async submitGuestbook(invitationId: string, input: { name: string; message: string }) {
    await pause()
    if (!input.name.trim() || input.name.trim().length > 20 || !input.message.trim() || input.message.trim().length > 500) throw new Error('이름과 축하 메시지를 확인해 주세요.')
    mutate(db => { active(db, invitationId, 'guestbook'); db.guestbook.push({ id: id(), invitationId, name: input.name.trim(), message: input.message.trim(), createdAt: new Date().toISOString() }) })
  },
  async deleteGuestbookAsOwner(invitationId: string, entryId: string) {
    await pause()
    mutate(db => {
      own(db, invitationId)
      const entry = db.guestbook.find(message => message.id === entryId && message.invitationId === invitationId)
      if (!entry) throw new Error('삭제할 축하 메시지를 찾을 수 없어요.')
      db.guestbook = db.guestbook.filter(message => message.id !== entryId || message.invitationId !== invitationId)
    })
  },
  async deleteResponse(invitationId: string, entryId: string) { await pause(); mutate(db => { own(db, invitationId); db.responses = db.responses.filter(r => !(r.id === entryId && r.invitationId === invitationId)) }) },
}
export function ownerResponses(db: Database): RsvpEntry[] { const ids = db.invitations.filter(i => i.ownerId === db.user?.id).map(i => i.id); return db.responses.filter(r => ids.includes(r.invitationId)) }
export function ownerGuestbook(db: Database): GuestbookEntry[] { const ids = db.invitations.filter(i => i.ownerId === db.user?.id).map(i => i.id); return db.guestbook.filter(b => ids.includes(b.invitationId)).map(publicBook) }
