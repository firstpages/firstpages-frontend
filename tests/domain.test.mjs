import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'

class MemoryStorage {
  values = new Map()
  getItem(key) { return this.values.get(key) ?? null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
  clear() { this.values.clear() }
}
globalThis.localStorage = new MemoryStorage()
globalThis.sessionStorage = new MemoryStorage()
globalThis.window = new EventTarget()
const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-domain-vite-'))
let server
after(async () => {
  try { await server?.close() }
  finally { await rm(cacheDir, { recursive: true, force: true }) }
})
server = await createServer({ configFile: false, cacheDir, resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } }, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const { mockApi: api, getSnapshot, setVerifiedUser, ownerGuestbook } = await server.ssrLoadModule('/tests/fixtures/legacy-invitation-storage.ts')
const { fontOptions, selectableFontOptions, getFontPickerOptions, fontFamily } = await server.ssrLoadModule('/src/features/templates/fonts.ts')
const { sampleContent, getTemplateSampleContent, createEmptyContent, templates } = await server.ssrLoadModule('/src/features/templates/catalog.ts')
const { sampleImages, colorSampleImages, isTemplateSampleImage } = await server.ssrLoadModule('/src/features/templates/sample-images.ts')
const { normalizeInvitationContent } = await server.ssrLoadModule('/src/features/invitations/normalization.ts')
const { applyFontReview } = await server.ssrLoadModule('/src/features/invitations/font-review.ts')
const { photoExampleBatch } = await server.ssrLoadModule('/src/features/invitations/photo-examples.ts')
const { remainingGallerySlots } = await server.ssrLoadModule('/src/features/invitations/photo-limits.ts')
const { galleryReleaseIndex } = await server.ssrLoadModule('/src/features/invitation/gallery-motion.ts')
const { normalizePhotoCrop, photoCropGeometry, panPhotoCrop, zoomPhotoCrop, photoCropStyle, MIN_PHOTO_ZOOM, MAX_PHOTO_ZOOM } = await server.ssrLoadModule('/src/features/invitations/photo-crop.ts')
const { createCompleteSample } = await server.ssrLoadModule('/src/features/invitations/complete-sample.ts')
const { validateContent, validateInvitationSave, sanitizePublicContent } = await server.ssrLoadModule('/src/features/invitations/validation.ts')
const calendar = await server.ssrLoadModule('/src/features/editor/wedding-date-utils.ts')
const { getWeddingCountdown, getWeddingDaysUntil } = await server.ssrLoadModule('/src/features/invitation/wedding-countdown.ts')
const { fitViewerPhoto, clampPhotoView, zoomPhotoView } = await server.ssrLoadModule('/src/features/invitation/photo-viewer-geometry.ts')

const { getTemplatePresentation } = await server.ssrLoadModule('/src/features/invitation/template-themes.ts')
const { createEditorPreviewContent } = await server.ssrLoadModule('/src/features/editor/editor-preview.ts')
const { editorPlaceholders, getParentPlaceholders } = await server.ssrLoadModule('/src/features/editor/editor-placeholders.ts')
const { getEditorFieldErrors } = await server.ssrLoadModule('/src/features/editor/editor-field-validation.ts')
const { summarizeRsvps } = await server.ssrLoadModule('/src/features/responses/response-data.ts')
const authContract = await server.ssrLoadModule('/src/features/auth/api.ts')
const authFlow = await server.ssrLoadModule('/src/features/auth/flow.ts')
const { createSessionCoordinator } = await server.ssrLoadModule('/src/features/auth/session-coordinator.ts')
const copy = value => structuredClone(value)
const current = id => getSnapshot().invitations.find(i => i.id === id)

await test('invitation lifecycle preserves publication, privacy, and response ownership', async t => {
  let invitation
  await t.test('creator mutations require a session', async () => {
    await assert.rejects(api.createInvitation('our-moment'), /로그인/)
    await api.loginDemo()
    invitation = await api.createInvitation('our-moment')
    assert.equal(invitation.content.rsvp.enabled, false)
    assert.equal(invitation.content.interview.enabled, false)
    await assert.rejects(api.deleteInvitation('someone-elses-id'), /접근/)
  })
  await t.test('empty creation and draft saves persist an empty title before publication fields are complete', async () => {
    const before = copy(current(invitation.id))
    assert.equal(before.content.managementTitle, '')
    assert.equal(JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(item => item.id === invitation.id).content.managementTitle, '')
    await assert.rejects(api.publishInvitation(invitation.id, before.content, invitation.version), /이름|날짜/)
    assert.deepEqual(current(invitation.id), before, 'rejected publication must not change version, status, link or stored content')
    const content = createEmptyContent('our-moment')
    content.managementTitle = ''
    const draft = await api.saveInvitation(invitation.id, content, invitation.version)
    assert.equal(draft.content.managementTitle, '')
    assert.equal(draft.status, 'DRAFT')
    assert.equal(draft.version, invitation.version + 1)
    assert.equal(draft.publicId, invitation.publicId)
    assert.equal(api.getPublicInvitation(draft.publicId), undefined)
    assert.equal(draft.content.groomName, '')
    assert.equal(draft.content.date, '')
    await assert.rejects(api.publishInvitation(draft.id, draft.content, draft.version), /이름|날짜/)
  })
  await t.test('publishing is an explicit snapshot; failed and stale applies preserve it', async () => {
    const draft = current(invitation.id)
    const published = await api.publishInvitation(draft.id, copy(sampleContent), draft.version)
    const originalName = api.getPublicInvitation(published.publicId).content.groomName
    const editing = copy(published.content); editing.groomName = '새 이름'
    assert.equal(api.getPublicInvitation(published.publicId).content.groomName, originalName)
    const invalid = copy(editing); invalid.address = ''; invalid.locationConfirmed = false
    await assert.rejects(api.publishInvitation(published.id, invalid, published.version), /위치/)
    assert.equal(api.getPublicInvitation(published.publicId).content.groomName, originalName)
    const updated = await api.publishInvitation(published.id, editing, published.version)
    assert.equal(updated.publicId, published.publicId)
    await assert.rejects(api.publishInvitation(published.id, copy(sampleContent), published.version), /먼저 저장/)
    assert.equal(api.getPublicInvitation(published.publicId).content.groomName, '새 이름')
  })
  await t.test('hidden fields and nonpublic phone numbers are removed from public data', () => {
    const content = copy(sampleContent)
    content.managementTitle = 'PRIVATE'
    content.contactsEnabled = false
    content.contacts = [{ id: 'contact', side: 'groom', relation: '신랑', name: '가나다', phone: '010-1234-5678', public: false }]
    content.parents[0].phone = '010-9999-0000'
    content.accountsEnabled = false
    content.accounts = [{ id: 'account', side: 'bride', relation: '신부', bank: '은행', number: '001-111-222', holder: '가나다' }]
    content.interview.enabled = false
    const result = sanitizePublicContent(content)
    assert.equal(result.managementTitle, '')
    assert.deepEqual(result.contacts, [])
    assert.deepEqual(result.accounts, [])
    assert.deepEqual(result.interview.items, [])
    assert.equal(result.parents[0].phone, '')
    assert.equal(content.parents[0].phone, '010-9999-0000')
  })
  await t.test('RSVP submissions create independent records without an editing identity', async () => {
    await api.submitRsvp(invitation.id, { name: '하객 하나', status: 'attending', side: 'groom' })
    const first = copy(getSnapshot().responses.find(entry => entry.invitationId === invitation.id))
    await api.submitRsvp(invitation.id, { name: '하객 하나', status: 'declining', side: 'bride' })
    const entries = getSnapshot().responses.filter(entry => entry.invitationId === invitation.id)
    assert.equal(entries.length, 2)
    assert.deepEqual(entries.find(entry => entry.id === first.id), first)
    assert.equal(new Set(entries.map(entry => entry.id)).size, 2)
    assert.equal(typeof api.getOwnRsvp, 'undefined')
    assert.equal(localStorage.getItem(`firstpage-rsvp-${invitation.id}`), null)
    assert.deepEqual(Object.keys(first).sort(), ['id', 'invitationId', 'name', 'status', 'side', 'createdAt'].sort())
  })
  await t.test('guestbook accepts repeated names and messages as separate posts without a submission limit', async () => {
    const input = { name: '친구', message: '결혼 축하해요!\n행복하세요.' }
    await Promise.all([api.submitGuestbook(invitation.id, input), api.submitGuestbook(invitation.id, input)])
    for (let count = 0; count < 4; count++) await api.submitGuestbook(invitation.id, input)
    const entries = api.getGuestbook(invitation.id)
    assert.equal(entries.length, 6)
    assert.equal(new Set(entries.map(entry => entry.id)).size, 6)
    assert(entries.every(entry => entry.name === input.name && entry.message === input.message))
    const stored = getSnapshot().guestbook.find(entry => entry.id === entries[0].id)
    assert.deepEqual(Object.keys(stored).sort(), ['id', 'invitationId', 'name', 'message', 'createdAt'].sort())
    assert.equal(typeof api.deleteGuestbook, 'undefined')
    assert.equal(typeof api.deleteGuestbookAsOwner, 'function')
    await assert.rejects(api.submitGuestbook(invitation.id, { name: '', message: '축하해요' }), /이름/)
    await assert.rejects(api.submitGuestbook(invitation.id, { name: '친구', message: '가'.repeat(501) }), /메시지/)
  })
  await t.test('hide and close block guest actions, preserve owner records, and retain the link', async () => {
    const before = current(invitation.id)
    const hidden = copy(before.content); hidden.rsvp.enabled = false; hidden.guestbookEnabled = false
    const result = await api.publishInvitation(before.id, hidden, before.version)
    await assert.rejects(api.submitRsvp(before.id, { name: '손님', status: 'attending', side: 'groom' }), /응답을 받지/)
    await assert.rejects(api.submitGuestbook(before.id, { name: '손님', message: '축하해요' }), /응답을 받지/)
    assert.equal(getSnapshot().responses.filter(r => r.invitationId === before.id).length, 2)
    await api.closeInvitation(before.id)
    assert.equal(api.getPublicInvitation(result.publicId), undefined)
    const closed = current(before.id)
    await api.publishInvitation(closed.id, closed.content, closed.version)
    assert.equal(api.getPublicInvitation(result.publicId).publicId, result.publicId)
  })
  await t.test('ending publication removes only the public copy and republishing uses the latest saved draft', async () => {
    const before = copy(current(invitation.id))
    const responses = copy(getSnapshot().responses)
    const guestbook = copy(getSnapshot().guestbook)
    await api.closeInvitation(before.id)
    const draft = copy(current(before.id))
    assert.equal(draft.status, 'DRAFT')
    assert.equal(draft.published, null)
    assert.deepEqual(draft.content, before.content)
    assert.equal(draft.publicId, before.publicId)
    assert.equal(draft.ownerId, before.ownerId)
    assert.equal(draft.version, before.version + 1)
    assert.deepEqual(getSnapshot().responses, responses)
    assert.deepEqual(getSnapshot().guestbook, guestbook)
    assert.equal(api.getPublicInvitation(before.publicId), undefined)
    await assert.rejects(api.submitRsvp(before.id, { name: '하객', status: 'attending', side: 'groom' }), /응답을 받지/)
    await assert.rejects(api.submitGuestbook(before.id, { name: '하객', message: '축하해요' }), /응답을 받지/)
    await assert.rejects(api.publishInvitation(before.id, before.content, before.version), /먼저 저장/)
    const latest = copy(draft.content); latest.groomName = '최신 작성본의 신랑'
    const saved = await api.saveInvitation(draft.id, latest, draft.version)
    assert.equal(saved.status, 'DRAFT')
    assert.equal(saved.published, null)
    assert.equal(api.getPublicInvitation(saved.publicId), undefined)
    const reopened = await api.publishInvitation(saved.id, saved.content, saved.version)
    assert.equal(reopened.status, 'PUBLISHED')
    assert.equal(reopened.publicId, before.publicId)
    assert.equal(reopened.published.groomName, latest.groomName)
    assert.equal(api.getPublicInvitation(before.publicId).content.groomName, latest.groomName)
    assert.deepEqual(getSnapshot().responses, responses)
    assert.deepEqual(getSnapshot().guestbook, guestbook)
  })
  await t.test('delete removes all child records and blocks stale writes', async () => {
    const record = current(invitation.id)
    await api.deleteInvitation(record.id)
    assert.equal(api.getPublicInvitation(record.publicId), undefined)
    assert.equal(getSnapshot().responses.filter(r => r.invitationId === record.id).length, 0)
    assert.equal(getSnapshot().guestbook.filter(b => b.invitationId === record.id).length, 0)
    await assert.rejects(api.publishInvitation(record.id, record.content, record.version), /접근/)
  })
})

await test('validation applies file readiness, interview, and location rules', () => {
  for (const template of templates) {
    const fresh = createEmptyContent(template.id)
    assert.equal(fresh.managementTitle, '', `${template.id} must start with an empty title`)
    assert.equal(fresh.templateVersion, template.version)
    assert.equal(validateContent(fresh, false).length, 0, `${template.id} must start with valid draft defaults`)
  }
  const content = copy(sampleContent)
  content.heroPhoto.status = 'processing'
  assert(validateContent(content, false).some(issue => issue.section === 'photos'))
  content.heroPhoto.status = 'ready'
  content.interview.items[0].groomAnswer = ''; content.interview.items[0].brideAnswer = ''
  assert.equal(validateContent(content, false).length, 0)
  assert(validateContent(content, true).some(issue => issue.section === 'interview'))
  content.interview.enabled = false
  assert.equal(validateContent(content, true).length, 0)
  content.contacts = [{ id: 'p', side: 'groom', relation: '신랑', name: '테스트', phone: '-------', public: true }]
  content.contactsEnabled = true
  assert(validateContent(content, true).some(issue => issue.section === 'contacts'))
  content.contacts = []; content.contactsEnabled = false
  content.accountsEnabled = true
  content.accounts = [{ id: 'a', side: 'groom', relation: '신랑', bank: '은행', number: '-----', holder: '테스트' }]
  assert(validateContent(content, true).some(issue => issue.section === 'accounts'))
  content.accounts = []; content.locationConfirmed = false
  assert(validateContent(content, true).some(issue => issue.section === 'venue'))
})

await test('editor inline errors separate supplied-value checks from required errors and clear corrected values', () => {
  for (const template of templates) assert.deepEqual(getEditorFieldErrors(createEmptyContent(template.id), false), {})
  const content = createCompleteSample({ ownerId: 'inline-owner', invitationId: 'inline-draft', publicId: 'inline-public' }).invitation.content
  const original = copy(content)
  content.groomName = '   '
  content.brideName = ''
  content.date = ''
  content.time = ''
  const errors = getEditorFieldErrors(content, true)
  assert.match(errors.groomName, /신랑 이름/)
  assert.match(errors.brideName, /신부 이름/)
  assert.match(errors.date, /날짜/)
  assert.match(errors.time, /시간/)
  assert.deepEqual(getEditorFieldErrors(content, false), {})
  Object.assign(content, { groomName: original.groomName, brideName: original.brideName, date: original.date, time: original.time })
  assert.deepEqual(getEditorFieldErrors(content, true), {})
  assert.deepEqual(content, original, 'deriving errors must not alter authored content')
})

await test('editor inline errors identify only the invalid members of repeated notices, parents, and accounts', () => {
  const content = createCompleteSample({ ownerId: 'inline-owner', invitationId: 'inline-repeat', publicId: 'inline-public' }).invitation.content
  content.notices[0].title = ' '
  content.notices[1].body = '안'.repeat(1001)
  content.parents[0].relation = ''
  content.parents[1].phone = 'not-a-phone'
  content.accounts[0].bank = ''
  content.accounts[1].number = 'ABC-12'
  const errors = getEditorFieldErrors(content, true)
  const expectedPaths = [
    `notices.${content.notices[0].id}.title`, `notices.${content.notices[1].id}.body`,
    `parents.${content.parents[0].id}.relation`, `parents.${content.parents[1].id}.phone`,
    `accounts.${content.accounts[0].id}.bank`, `accounts.${content.accounts[1].id}.number`,
  ]
  assert.deepEqual(Object.keys(errors).sort(), expectedPaths.sort())
  assert.match(errors[`notices.${content.notices[1].id}.body`], /1000자/)
  assert.match(errors[`accounts.${content.accounts[0].id}.bank`], /은행을 입력/)
  assert.equal(errors[`parents.${content.parents[0].id}.name`], undefined)
  assert.equal(errors[`accounts.${content.accounts[1].id}.bank`], undefined)
  assert.equal(errors[`notices.${content.notices[2].id}.body`], undefined)
})

await test('editor group requirements clear after one transport option and either interview answer are supplied', () => {
  const content = createCompleteSample({ ownerId: 'inline-owner', invitationId: 'inline-groups', publicId: 'inline-public' }).invitation.content
  const item = content.interview.items[0]
  item.question = ' '
  item.groomAnswer = ''
  item.brideAnswer = ' '
  content.transport = { enabled: true, transit: '', parking: ' ', shuttle: '' }
  const errors = getEditorFieldErrors(content, true)
  assert.equal(errors.transport, undefined)
  assert.equal(errors['transport.transit'], undefined)
  assert.equal(errors['transport.parking'], undefined)
  assert.match(errors[`interview.items.${item.id}.question`], /질문을 입력/)
  assert.match(errors[`interview.items.${item.id}.groomAnswer`], /신랑 답변을 입력/)
  assert.match(errors[`interview.items.${item.id}.brideAnswer`], /신부 답변을 입력/)
  assert.equal(errors[`interview.items.${content.interview.items[1].id}.groomAnswer`], undefined)
  assert.deepEqual(getEditorFieldErrors(content, false), {})
  item.question = '함께 좋아하는 일은 무엇인가요?'
  item.brideAnswer = '함께 걸으며 이야기를 나누는 일이에요.'
  content.transport.parking = '주차장을 이용해 주세요.'
  assert.deepEqual(Object.keys(getEditorFieldErrors(content, true)), [`interview.items.${item.id}.groomAnswer`])
  item.groomAnswer = '함께 산책해요.'
  assert.deepEqual(getEditorFieldErrors(content, true), {})
  item.question = ''; item.brideAnswer = ''; content.transport.parking = ''
  content.interview.enabled = false; content.transport.enabled = false
  assert.deepEqual(getEditorFieldErrors(content, true), {}, 'disabling a group immediately clears conditional required errors')
})

await test('complete editor checks ignore dormant phone and account errors while format-only inspection retains them', () => {
  const content = createCompleteSample({ ownerId: 'inline-owner', invitationId: 'inline-hidden', publicId: 'inline-public' }).invitation.content
  content.parentsEnabled = false; content.contactsEnabled = false; content.accountsEnabled = false
  content.greeting.enabled = false; content.noticesEnabled = false; content.interview.enabled = false; content.rsvp.enabled = false
  content.parents[0].name = ''; content.parents[0].relation = ''; content.parents[0].phone = 'invalid'
  content.contacts[0].phone = '010-not-valid'; content.contacts[0].public = false
  content.accounts[0].bank = ''; content.accounts[0].number = '-----'
  content.greeting.title = ''; content.greeting.body = ''
  content.notices[0].title = ''; content.notices[0].body = ''
  content.interview.title = ''; content.interview.items[0].question = ''; content.interview.items[0].groomAnswer = ''; content.interview.items[0].brideAnswer = ''
  content.rsvp.title = ''; content.rsvp.description = ''
  const expected = [
    `parents.${content.parents[0].id}.phone`, `contacts.${content.contacts[0].id}.phone`, 'contacts.groom.phone',
    `accounts.${content.accounts[0].id}.number`,
  ].sort()
  assert.deepEqual(getEditorFieldErrors(content, true), {})
  assert.deepEqual(Object.keys(getEditorFieldErrors(content, false)).sort(), expected)
  content.parents[0].phone = '+82 (10) 1234-5678'; content.contacts[0].phone = ''; content.accounts[0].number = '123-45'
  assert.deepEqual(getEditorFieldErrors(content, true), {})
})

await test('editor interview length errors and duplicate legacy contact errors do not bleed into sibling inputs', () => {
  const content = createCompleteSample({ ownerId: 'inline-owner', invitationId: 'inline-length', publicId: 'inline-public' }).invitation.content
  const first = content.interview.items[0]
  const second = content.interview.items[1]
  first.question = '질'.repeat(101)
  second.groomAnswer = '답'.repeat(1001)
  content.contacts.push({ ...content.contacts[0], id: 'legacy-duplicate-contact', phone: 'bad-phone' })
  const errors = getEditorFieldErrors(content, false)
  assert.deepEqual(Object.keys(errors).sort(), [
    `interview.items.${first.id}.question`, `interview.items.${second.id}.groomAnswer`, 'contacts.legacy-duplicate-contact.phone',
  ].sort())
  assert.match(errors[`interview.items.${first.id}.question`], /100자/)
  assert.match(errors[`interview.items.${second.id}.groomAnswer`], /1000자/)
  assert.equal(errors['contacts.groom.phone'], undefined)
  assert.equal(errors[`interview.items.${first.id}.groomAnswer`], undefined)
})

await test('complete validation requires enabled section content while supplied-value checks allow missing values', async t => {
  const cases = [
    ['partial greeting', 'photos', ['greetingBody'], c => { c.greeting = { enabled: true, title: '인사말 제목', body: ' ' } }, c => { c.greeting.enabled = false }],
    ['incomplete notice', 'venue', ['empty-notice'], c => { c.noticesEnabled = true; c.notices = [{ id: 'empty-notice', title: ' ', body: '' }] }, c => { c.noticesEnabled = false }],
    ['incomplete parent', 'contacts', ['incomplete-parent'], c => { c.parentsEnabled = true; c.parents = [{ id: 'incomplete-parent', side: 'groom', relation: '아버지', name: ' ', public: false, phone: '' }] }, c => { c.parents = [] }],
    ['incomplete account', 'accounts', ['empty-account'], c => { c.accountsEnabled = true; c.accounts = [{ id: 'empty-account', side: 'groom', relation: '', bank: '', number: '', holder: '' }] }, c => { c.accountsEnabled = false }],
    ['RSVP copy', 'rsvp', ['rsvpTitle', 'rsvpDescription'], c => { c.rsvp = { enabled: true, title: '', description: ' ' } }, c => { c.rsvp.enabled = false }],
    ['guestbook photo', 'guestbook', ['guestbookPhoto'], c => { c.guestbookEnabled = true; c.guestbookPhoto = null }, c => { c.guestbookEnabled = false }],
  ]
  for (const [name, section, fields, empty, disable] of cases) {
    await t.test(name, () => {
      const content = copy(sampleContent)
      empty(content)
      assert.deepEqual(validateContent(content, false), [], 'format-only validation does not require missing content')
      const issues = validateContent(content, true)
      for (const field of fields) assert(issues.some(issue => issue.section === section && issue.field === field), `${name}: ${field}`)
      disable(content)
      assert.deepEqual(validateContent(content, true), [], 'hidden sections do not require content')
    })
  }
})

await test('conditional publication allows one relevant item without requiring private or unavailable alternatives', () => {
  const content = copy(sampleContent)
  content.heroPhoto = null
  content.gallery = [copy(sampleContent.gallery[0])]
  content.parents = [{ id: 'one-parent', side: 'bride', relation: '어머니', name: '혼주', public: false, phone: '' }]
  content.contactsEnabled = true
  content.contacts = [
    { id: 'one-public-contact', side: 'groom', relation: '신랑', name: content.groomName, public: true, phone: '010-1234-5678' },
    { id: 'one-private-contact', side: 'bride', relation: '신부', name: content.brideName, public: false, phone: '' },
  ]
  content.accountsEnabled = true
  content.accounts = [{ id: 'one-account', side: 'groom', relation: '신랑', bank: '테스트 은행', number: '123-456-789', holder: content.groomName }]
  content.noticesEnabled = true
  content.notices = [{ id: 'one-notice', title: '식사 안내', body: '식사를 준비했어요.' }]
  content.interview.items = [{ id: 'one-question', question: '처음 만난 날은?', groomAnswer: '산책하던 날이에요.', brideAnswer: '봄날이었어요.' }]
  content.guestbookEnabled = true
  for (const key of ['transit', 'parking', 'shuttle']) {
    content.transport = { enabled: true, transit: '', parking: '', shuttle: '', [key]: '오시는 길을 안내해요.' }
    assert.deepEqual(validateContent(content, true), [], key)
  }
  content.contacts[0].phone = ''
  assert.deepEqual(validateContent(content, true), [], 'both phone numbers may be empty')
  assert.deepEqual(sanitizePublicContent(content).contacts, [], 'blank numbers do not reach the public response')
  assert.equal(sanitizePublicContent(content).interview.title, '이야기를 들려드려요')
  content.interview.items[0].brideAnswer = ' '
  assert.deepEqual(sanitizePublicContent(content).interview.items, [], 'incomplete questions stay out of the public response')
  content.interview.items = []
  assert.deepEqual(validateContent(content, true), [], 'an empty Q&A section is optional')
  content.gallery = []; content.greeting = { enabled: true, title: '', body: '' }; content.notices = []
  assert.deepEqual(validateContent(content, true), [], 'empty photos, greeting and notices are optional')
})

await test('named incomplete drafts reject only supplied invalid active input and preserve prior saved contents on failure', async () => {
  await api.loginDemo()
  const created = await api.createInvitation('our-moment')
  const content = createEmptyContent('our-moment')
  content.managementTitle = '  다음에 이어 쓸 청첩장  '
  const saved = await api.saveInvitation(created.id, content, created.version)
  assert.equal(saved.content.managementTitle, '다음에 이어 쓸 청첩장')
  assert.equal(saved.status, 'DRAFT')
  assert.equal(saved.published, null)
  assert.deepEqual(validateInvitationSave(saved.content, false), [])
  assert.deepEqual(getEditorFieldErrors(saved.content, false, validateInvitationSave(saved.content, false)), {})
  assert(validateInvitationSave(saved.content, true).some(issue => issue.field === 'groomName'))
  const invalidCases = [
    ['title length', value => { value.managementTitle = '가'.repeat(51) }],
    ['name length', value => { value.groomName = '가'.repeat(31) }],
    ['date', value => { value.date = '2027-02-30' }],
    ['time', value => { value.time = '25:90' }],
    ['coordinates', value => { value.lat = 100 }],
    ['phone', value => { value.contactsEnabled = true; value.contacts = [{ id: 'bad-phone', side: 'groom', relation: '신랑', name: '신랑', phone: 'ABC-0100000', public: true }] }],
    ['account', value => { value.accountsEnabled = true; value.accounts = [{ id: 'bad-account', side: 'groom', relation: '', bank: '', holder: '', number: 'ABC-123' }] }],
    ['photo', value => { value.gallery = [{ ...sampleContent.gallery[0], status: 'processing' }] }],
  ]
  for (const [label, change] of invalidCases) {
    const invalid = copy(saved.content)
    change(invalid)
    assert(validateInvitationSave(invalid, false).length > 0, label)
    assert(Object.keys(getEditorFieldErrors(invalid, false, validateInvitationSave(invalid, false))).length > 0, label)
    await assert.rejects(api.saveInvitation(saved.id, invalid, saved.version), Error, label)
    assert.deepEqual(current(saved.id), saved, label)
  }
  const next = copy(saved.content); next.time = '12:30'
  const updated = await api.saveInvitation(saved.id, next, saved.version)
  assert.equal(updated.content.time, '12:30')
  assert.equal(updated.content.date, '')
  await assert.rejects(api.saveInvitation(saved.id, next, saved.version), /먼저 저장/)
})

await test('clearing a saved title persists an empty value through draft saves, reloads, publication and public updates', async () => {
  await api.loginDemo()
  const created = await api.createInvitation('paper-cover')
  const input = copy(created.content)
  input.managementTitle = '  우리가 정한 제목  '
  const named = await api.saveInvitation(created.id, input, created.version)
  assert.equal(named.content.managementTitle, '우리가 정한 제목')
  const blank = { ...copy(named.content), managementTitle: '', groomName: '작성 중인 신랑' }
  assert.deepEqual(validateInvitationSave(blank, false), [])
  const saved = await api.saveInvitation(named.id, blank, named.version)
  assert.equal(saved.content.managementTitle, '')
  assert.equal(saved.content.groomName, '작성 중인 신랑')
  assert.equal(blank.managementTitle, '', 'saving must not mutate the submitted form input')
  assert.equal(JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(item => item.id === saved.id).content.managementTitle, '')
  const reload = new Event('storage')
  Object.defineProperty(reload, 'key', { value: 'firstpage-demo-v1' })
  window.dispatchEvent(reload)
  assert.deepEqual(current(saved.id), saved, 'reading a saved empty title must not restore an old title or persist a display fallback')
  assert.equal(api.getPublicInvitation(saved.publicId), undefined)
  const complete = { ...getTemplateSampleContent(templates.find(template => template.id === 'paper-cover')), managementTitle: '' }
  assert.deepEqual(validateInvitationSave(complete, true), [], 'management titles are not a public required field')
  const published = await api.publishInvitation(saved.id, complete, saved.version)
  assert.equal(published.content.managementTitle, '')
  assert.equal(api.getPublicInvitation(published.publicId).content.managementTitle, '', 'management titles stay private')
  const renamed = await api.publishInvitation(published.id, { ...copy(published.content), managementTitle: '공개 후 정한 제목' }, published.version)
  const applied = await api.publishInvitation(renamed.id, { ...copy(renamed.content), managementTitle: '   ', groomName: '공개 신랑' }, renamed.version)
  assert.equal(applied.content.managementTitle, '', 'whitespace-only input is saved as an empty string, even if a title was previously saved')
  assert.equal(applied.published.managementTitle, '')
  assert.equal(JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(item => item.id === applied.id).content.managementTitle, '')
  assert.equal(applied.published.groomName, '공개 신랑')
  await assert.rejects(api.publishInvitation(applied.id, complete, published.version), /먼저 저장/)
  assert.deepEqual(current(applied.id), applied)
})

await test('drafts accept missing conditional fields while publication and public updates enforce them', async () => {
  const invitation = await api.createInvitation('our-moment')
  const content = copy(sampleContent)
  content.greeting.body = ''
  const incomplete = await api.saveInvitation(invitation.id, content, invitation.version)
  assert.equal(incomplete.content.greeting.body, '')
  assert.equal(incomplete.status, 'DRAFT')
  await assert.rejects(api.publishInvitation(invitation.id, content, incomplete.version), /인사말 내용/)
  assert.deepEqual(current(invitation.id), incomplete)
  const draft = await api.saveInvitation(invitation.id, copy(sampleContent), incomplete.version)
  assert.equal(draft.status, 'DRAFT')
  assert.equal(current(draft.id).published, null)
  const published = await api.publishInvitation(draft.id, draft.content, draft.version)
  const invalid = copy(published.content)
  invalid.gallery[0].status = 'processing'
  await assert.rejects(api.saveInvitation(published.id, published.content, published.version), /변경사항 적용/)
  await assert.rejects(api.publishInvitation(published.id, invalid, published.version), /사진을 다시 확인/)
  assert.deepEqual(current(published.id), published)
  assert.deepEqual(api.getPublicInvitation(published.publicId).content.gallery, published.published.gallery)
})

await test('draft saves preserve dormant optional content and reject supplied invalid values when enabled', async () => {
  await api.loginDemo()
  const invitation = await api.createInvitation('our-moment')
  const content = copy(sampleContent)
  content.heroPhoto = null
  content.greeting = { enabled: false, title: '제'.repeat(51), body: '말'.repeat(1001) }
  content.galleryEnabled = false
  content.gallery = [{ ...content.gallery[0], status: 'error' }]
  content.transport = { enabled: false, transit: '길'.repeat(1001), parking: '', shuttle: '' }
  content.noticesEnabled = false
  content.notices = [{ id: 'dormant-notice', title: '안'.repeat(51), body: '내'.repeat(1001) }]
  content.parentsEnabled = false
  content.parents = [{ id: 'dormant-parent', side: 'groom', relation: '', name: '', phone: 'not-a-phone', public: true }]
  content.contactsEnabled = false
  content.contacts = [{ id: 'dormant-contact', side: 'bride', relation: '신부', name: content.brideName, phone: 'not-a-phone', public: true }]
  content.accountsEnabled = false
  content.accounts = [{ id: 'dormant-account', side: 'groom', relation: '', bank: '', number: 'invalid-account', holder: '' }]
  content.interview = { enabled: false, title: '질'.repeat(51), items: [{ id: 'dormant-question', question: '문'.repeat(101), groomAnswer: '답'.repeat(1001), brideAnswer: '' }] }
  content.rsvp = { enabled: false, title: '참'.repeat(51), description: '석'.repeat(301) }
  content.guestbookEnabled = false
  content.guestbookPhoto = { ...content.guestbookPhoto, status: 'processing' }
  const original = copy(content)
  assert.deepEqual(validateContent(content, true), [])
  assert.deepEqual(getEditorFieldErrors(content, true), {})
  assert(validateContent(content, false).length > 0, 'format-only inspection can still identify supplied dormant values')
  const saved = await api.saveInvitation(invitation.id, content, invitation.version)
  assert.deepEqual(saved.content, normalizeInvitationContent(original), 'turning features off must preserve authored dormant data')
  assert.equal(saved.status, 'DRAFT')
  assert.equal(saved.version, invitation.version + 1)
  assert.equal(saved.publicId, invitation.publicId)
  assert.equal(saved.published, null)
  const cases = [
    ['greeting', 'photos', c => { c.greeting.enabled = true }],
    ['gallery', 'photos', c => { c.galleryEnabled = true }],
    ['transport', 'venue', c => { c.transport.enabled = true }],
    ['notices', 'venue', c => { c.noticesEnabled = true }],
    ['parents', 'contacts', c => { c.parentsEnabled = true }],
    ['contacts', 'contacts', c => { c.contactsEnabled = true }],
    ['accounts', 'accounts', c => { c.accountsEnabled = true }],
    ['interview', 'interview', c => { c.interview.enabled = true }],
    ['rsvp', 'rsvp', c => { c.rsvp.enabled = true }],
    ['guestbook', 'guestbook', c => { c.guestbookEnabled = true }],
  ]
  for (const [name, section, enable] of cases) {
    const enabled = copy(saved.content)
    enable(enabled)
    assert(validateContent(enabled, true).some(issue => issue.section === section), name)
    assert(Object.keys(getEditorFieldErrors(enabled, true)).length > 0, name)
    await assert.rejects(api.saveInvitation(saved.id, enabled, saved.version), Error, name)
    assert.deepEqual(current(saved.id), saved, `${name}: refused saves preserve version, status, link and content`)
  }
  const published = await api.publishInvitation(saved.id, saved.content, saved.version)
  const publicContent = api.getPublicInvitation(published.publicId).content
  assert.deepEqual(publicContent.gallery, [])
  assert.deepEqual(publicContent.parents, [])
  assert.deepEqual(publicContent.contacts, [])
  assert.deepEqual(publicContent.accounts, [])
  assert.deepEqual(publicContent.notices, [])
  assert.deepEqual(publicContent.greeting, { enabled: false, title: '', body: '' })
  assert.deepEqual(publicContent.interview, { enabled: false, title: '이야기를 들려드려요', items: [] })
  assert.deepEqual(publicContent.rsvp, { enabled: false, title: '', description: '' })
  assert.deepEqual(publicContent.transport, { enabled: false, transit: '', parking: '', shuttle: '' })
  assert.equal(publicContent.guestbookPhoto, null)
  assert.deepEqual(published.content, normalizeInvitationContent(original))
  await api.closeInvitation(published.id)
  const closed = copy(current(published.id))
  const edited = { ...copy(closed.content), managementTitle: '공개 종료 후 저장한 내용' }
  const updated = await api.saveInvitation(closed.id, edited, closed.version)
  assert.equal(updated.status, 'DRAFT', 'saving after publication ends must keep the invitation as a draft')
  assert.equal(updated.version, closed.version + 1)
  assert.equal(updated.publicId, closed.publicId)
  assert.equal(updated.published, null, 'saving after publication ends must not restore the discarded public snapshot')
  assert.equal(api.getPublicInvitation(updated.publicId), undefined)
  assert.deepEqual(content, original)
})

await test('disabled sections still enforce structural limits and the always-visible hero photo readiness', () => {
  const cases = [
    ['gallery', 'photos', c => { c.galleryEnabled = false; c.gallery = Array.from({ length: 7 }, () => copy(sampleContent.gallery[0])) }],
    ['notices', 'venue', c => { c.noticesEnabled = false; c.notices = Array.from({ length: 4 }, (_, id) => ({ id: String(id), title: '', body: '' })) }],
    ['parents', 'contacts', c => { c.parentsEnabled = false; c.parents = Array.from({ length: 3 }, (_, id) => ({ id: String(id), side: 'groom', relation: '', name: '', phone: '', public: false })) }],
    ['accounts', 'accounts', c => { c.accountsEnabled = false; c.accounts = Array.from({ length: 4 }, (_, id) => ({ id: String(id), side: 'bride', relation: '', bank: '', number: '', holder: '' })) }],
    ['interview', 'interview', c => { c.interview.enabled = false; c.interview.items = Array.from({ length: 11 }, (_, id) => ({ id: String(id), question: '', groomAnswer: '', brideAnswer: '' })) }],
    ['hero', 'photos', c => { c.galleryEnabled = false; c.gallery = []; c.heroPhoto.status = 'processing' }],
  ]
  for (const [name, section, invalid] of cases) {
    const content = copy(sampleContent)
    invalid(content)
    assert(validateContent(content, true).some(issue => issue.section === section), name)
  }
})

await test('RSVP requires exactly one side and later submissions do not modify earlier responses', async () => {
  const draft = await api.createInvitation('our-moment')
  await api.publishInvitation(draft.id, copy(sampleContent), draft.version)
  for (const side of ['both', '', null, 'unknown']) {
    await assert.rejects(api.submitRsvp(draft.id, { name: '친구', status: 'attending', side }), /신랑 측 또는 신부 측/)
  }
  assert.equal(getSnapshot().responses.filter(entry => entry.invitationId === draft.id).length, 0)
  await api.submitRsvp(draft.id, { name: '친구', status: 'attending', side: 'groom' })
  const original = copy(getSnapshot().responses.find(entry => entry.invitationId === draft.id))
  await api.submitRsvp(draft.id, { name: '친구', status: 'attending', side: 'bride' })
  const entries = getSnapshot().responses.filter(entry => entry.invitationId === draft.id)
  assert.deepEqual(entries.find(entry => entry.id === original.id), original)
  assert.equal(entries.length, 2)
  const summary = summarizeRsvps(entries)
  assert.deepEqual(summary, { total: 2, attending: 2, declining: 0, groom: 1, bride: 1, unclassified: 0 })
  await api.deleteResponse(draft.id, original.id)
  assert.equal(getSnapshot().responses.filter(entry => entry.invitationId === draft.id).length, 1)
  await api.deleteInvitation(draft.id)
})

await test('legacy ambiguous RSVP sides never double count and retired password fields are removed', async () => {
  const legacy = copy(getSnapshot())
  const invitationId = legacy.invitations[0].id
  const stamp = new Date().toISOString()
  legacy.responses = ['groom', 'bride', 'both', '', 'both'].map((side, index) => ({ id: `legacy-rsvp-${index}`, invitationId, token: `legacy-token-${index}`, name: `손님 ${index}`, status: index === 4 ? 'declining' : 'attending', side, createdAt: stamp, updatedAt: stamp }))
  legacy.guestbook = [{ id: 'legacy-book', invitationId, name: '오래된 친구', message: '소중한 메시지는 남아요.', createdAt: stamp, requestId: 'legacy-request', password: 'retired', passwordHash: 'oldhash', salt: 'oldsalt' }]
  legacy.deletedGuestbookRequests = { [invitationId]: ['retired-request'] }
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  await api.updateProfile('데모 메이커')
  assert.deepEqual(getSnapshot().responses.map(entry => entry.side), ['groom', 'bride', null, null, null])
  assert(getSnapshot().responses.every(entry => !('token' in entry) && !('updatedAt' in entry)))
  const summary = summarizeRsvps(getSnapshot().responses)
  assert.deepEqual(summary, { total: 5, attending: 4, declining: 1, groom: 1, bride: 1, unclassified: 2 })
  assert.equal(summary.groom + summary.bride + summary.unclassified, summary.attending)
  const stored = JSON.parse(localStorage.getItem('firstpage-demo-v1')).guestbook[0]
  assert.deepEqual(stored, { id: 'legacy-book', invitationId, name: '오래된 친구', message: '소중한 메시지는 남아요.', createdAt: stamp })
  assert.equal('deletedGuestbookRequests' in JSON.parse(localStorage.getItem('firstpage-demo-v1')), false)
})

await test('reading legacy empty titles never fills them or changes named invitations and other saved data', async () => {
  await api.loginDemo()
  const created = await api.createInvitation('our-moment')
  const second = await api.createInvitation('paper-cover')
  const legacy = copy(getSnapshot())
  legacy.invitations.find(item => item.id === created.id).content.managementTitle = ''
  legacy.invitations.find(item => item.id === second.id).content.managementTitle = '   '
  const expected = copy(legacy)
  applyFontReview(expected)
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  const restore = () => {
    const event = new Event('storage')
    Object.defineProperty(event, 'key', { value: 'firstpage-demo-v1' })
    window.dispatchEvent(event)
  }
  restore()
  assert.deepEqual(getSnapshot(), expected, 'titles, versions, links, public snapshots and guest data stay intact')
  assert.deepEqual(JSON.parse(localStorage.getItem('firstpage-demo-v1')), expected)
  restore()
  assert.deepEqual(getSnapshot(), expected, 'repeated reads must not change empty or whitespace titles')
})

await test('legacy CLOSED records become persisted drafts without losing their latest content, link or guest records', async () => {
  await api.loginDemo()
  const created = await api.createInvitation('our-moment')
  const published = await api.publishInvitation(created.id, copy(sampleContent), created.version)
  await api.submitRsvp(published.id, { name: '기존 하객', status: 'attending', side: 'bride' })
  await api.submitGuestbook(published.id, { name: '기존 하객', message: '작성본을 보존해 주세요' })
  const legacy = copy(getSnapshot())
  const source = legacy.invitations.find(item => item.id === published.id)
  source.status = 'CLOSED'
  source.content.groomName = '공개 종료 후 저장한 신랑'
  source.content.greeting.body = '공개본과 다른 최신 인사말'
  const expected = { ...copy(source), status: 'DRAFT', published: null }
  const responses = copy(legacy.responses)
  const guestbook = copy(legacy.guestbook)
  const others = copy(legacy.invitations.filter(item => item.id !== source.id))
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  const restore = () => {
    const event = new Event('storage')
    Object.defineProperty(event, 'key', { value: 'firstpage-demo-v1' })
    window.dispatchEvent(event)
  }
  restore()
  assert.deepEqual(current(source.id), expected)
  assert.equal(api.getPublicInvitation(source.publicId), undefined)
  assert.deepEqual(getSnapshot().responses, responses)
  assert.deepEqual(getSnapshot().guestbook, guestbook)
  assert.deepEqual(getSnapshot().invitations.filter(item => item.id !== source.id), others)
  const persisted = JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(item => item.id === source.id)
  assert.deepEqual(persisted, expected)
  restore()
  assert.deepEqual(current(source.id), expected, 'reloading a migrated draft does not change its version, dates or content')
  const reopened = await api.publishInvitation(source.id, current(source.id).content, current(source.id).version)
  assert.equal(reopened.publicId, source.publicId)
  assert.equal(reopened.published.groomName, source.content.groomName)
  assert.equal(reopened.published.greeting.body, source.content.greeting.body)
})

await test('legacy browser records retain their original template version', async () => {
  const legacy = copy(getSnapshot())
  for (const invitation of legacy.invitations) {
    delete invitation.content.templateVersion
    if (invitation.published) delete invitation.published.templateVersion
  }
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  await api.updateProfile('데모 메이커')
  assert(getSnapshot().invitations.every(invitation => invitation.content.templateVersion === 1))
})

await test('legacy parent markers are removed without publishing a previously blocked phone', async () => {
  const legacy = copy(getSnapshot())
  const invitation = legacy.invitations[0]
  const content = copy(sampleContent)
  content.parentsEnabled = true
  content.parents = [
    { id: 'legacy-parent', side: 'groom', relation: '아버지', name: '일반 혼주', phone: '010-1234-5678', public: true, deceased: true },
    { id: 'ordinary-parent', side: 'bride', relation: '어머니', name: '공개 혼주', phone: '010-2222-3333', public: true, deceased: false },
  ]
  content.contactsEnabled = true
  content.contacts = [{ id: 'legacy-contact', side: 'groom', relation: '신랑', name: '일반 연락처', phone: '010-4444-5555', public: true, deceased: true }]
  invitation.content = content
  invitation.published = copy(content)
  invitation.status = 'PUBLISHED'
  const publicLegacy = sanitizePublicContent(content)
  assert.equal(publicLegacy.parents[0].name, '일반 혼주')
  assert.equal(publicLegacy.parents[0].phone, '')
  assert.equal(publicLegacy.parents[1].phone, '010-2222-3333')
  assert.deepEqual(publicLegacy.contacts, [])
  assert.equal('deceased' in publicLegacy.parents[0], false)

  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  await api.updateProfile('마이그레이션 메이커')
  const migrated = current(invitation.id)
  for (const value of [migrated.content, migrated.published]) {
    assert.equal(value.parents[0].public, false)
    assert.equal(value.parents[1].public, true)
    assert.equal(value.contacts[0].public, false)
    assert.equal(value.parents[0].phone, '010-1234-5678')
    assert([...value.parents, ...value.contacts].every(contact => !('deceased' in contact)))
  }
  assert.equal(api.getPublicInvitation(invitation.publicId).content.parents[0].phone, '')
  assert.equal(JSON.stringify(JSON.parse(localStorage.getItem('firstpage-demo-v1'))).includes('deceased'), false)

  const edited = copy(migrated.content)
  edited.parents[0].public = true
  edited.contacts[0].public = true
  await api.publishInvitation(migrated.id, edited, migrated.version)
  const published = api.getPublicInvitation(invitation.publicId).content
  assert.equal(published.parents[0].phone, '010-1234-5678')
  assert.equal(published.contacts[0].phone, '010-4444-5555')
})

await test('custom calendar handles leap dates, year boundaries, and the six-week grid', () => {
  assert.equal(calendar.daysInMonth(2024, 2), 29)
  assert.equal(calendar.daysInMonth(1900, 2), 28)
  assert.equal(calendar.daysInMonth(2000, 2), 29)
  assert.equal(calendar.parseCalendarDate('2027-02-29'), null)
  assert.equal(calendar.parseCalendarDate('2027-04-31'), null)
  assert.equal(calendar.shiftCalendarDays('2027-12-31', 1), '2028-01-01')
  assert.equal(calendar.shiftCalendarDays('0001-01-01', -1), '0001-01-01')
  assert.equal(calendar.shiftCalendarDays('9999-12-31', 1), '9999-12-31')
  assert.equal(calendar.shiftCalendarMonths('2027-01-31', 1), '2027-02-28')
  assert.equal(calendar.shiftCalendarMonths('2024-01-31', 1), '2024-02-29')
  assert.equal(calendar.shiftCalendarMonths('2024-02-29', 12), '2025-02-28')
  const cells = calendar.calendarMonthCells(2027, 5)
  assert.equal(cells.length, 42)
  assert.equal(calendar.weekdayOfDate(calendar.formatCalendarDate(cells[0])), 0)
  assert.equal(cells.filter(cell => cell.month === 5).length, 31)
  assert.equal(calendar.todayInSeoul(new Date('2027-03-31T15:00:00Z')), '2027-04-01')
})
await test('custom time picker preserves every minute including noon and midnight', () => {
  assert.equal(calendar.partsToTime('am', 12, 0), '00:00')
  assert.equal(calendar.partsToTime('pm', 12, 0), '12:00')
  assert.equal(calendar.partsToTime('pm', null, 0), '')
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute++) {
      const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      const parts = calendar.timeToParts(value)
      assert.equal(calendar.partsToTime(parts.period, parts.hour, parts.minute), value)
    }
  }
})


await test('Kakao membership accepts verified session states and only outstanding consent documents', async () => {
  const { parseAuthSession } = authContract
  const { registrationInput } = authFlow
  const documents = [
    { id: 'terms', version: '2026-10-25', title: '이용약관 동의', required: true, content: '이용약관 전문' },
    { id: 'privacy', version: '2026-10-25', title: '개인정보 수집·이용 동의', required: true, content: '수집 항목·목적·보관 기간 전문' },
  ]
  const pending = { status: 'onboarding_required', expiresAt: '2030-01-01T00:00:00.000Z', documents }
  assert.equal(parseAuthSession({ status: 'anonymous' }).status, 'anonymous')
  assert.equal(parseAuthSession({ status: 'authenticated', user: { id: 'server-member', name: '닉네임', provider: 'kakao' } }).status, 'authenticated')
  assert.throws(() => parseAuthSession({ status: 'authenticated', user: { id: 'claimed-member', name: '누군가', provider: 'demo' } }))
  assert.throws(() => parseAuthSession({ ...pending, documents: [documents[0], documents[0]] }))
  assert.throws(() => registrationInput(pending, '   ', { terms: true, privacy: true }), /닉네임/)
  assert.throws(() => registrationInput(pending, '가'.repeat(31), { terms: true, privacy: true }), /닉네임/)
  assert.throws(() => registrationInput(pending, '첫장', { terms: true }), /동의/)
  assert.throws(() => registrationInput({ ...pending, expiresAt: '2000-01-01T00:00:00.000Z' }, '첫장', { terms: true, privacy: true }), /만료/)
  const input = registrationInput(parseAuthSession(pending), '  첫장  ', { terms: true, privacy: true })
  assert.equal(input.nickname, '첫장')
  assert.deepEqual(input.consents, documents.map(({ id, version }) => ({ id, version, accepted: true })))
  // Kakao Sync/server may have already recorded one or all agreements.
  assert.equal(registrationInput(parseAuthSession({ ...pending, documents: [documents[1]] }), '첫장', { privacy: true }).consents.length, 1)
  assert.deepEqual(registrationInput(parseAuthSession({ ...pending, documents: [] }), '첫장', {}).consents, [])
})

await test('auth navigation keeps explicit intents safe and direct callbacks cannot create actions', async () => {
  const flow = authFlow
  sessionStorage.clear()
  const direct = flow.readAuthIntent(new URLSearchParams({ next: '/account', template: 'ever-after', favorite: 'dear-you', new: 'true' }))
  assert.equal(direct.next, '/')
  assert.equal(direct.template, undefined)
  assert.equal(direct.favorite, undefined)
  for (const next of ['https://evil.example', '//evil.example', '/\\evil.example', '/auth/callback?template=x', '/login', '/%2f%2fevil.example']) {
    const destination = flow.localDestination(next)
    assert(destination.startsWith('/') && !destination.startsWith('//'))
    assert(!destination.startsWith('/auth/') && destination !== '/login')
  }
  const query = new URLSearchParams({ next: '/templates/dear-you', template: 'dear-you', favorite: 'ever-after', mode: 'signup', code: 'do-not-store', access_token: 'do-not-store' })
  const begun = flow.beginAuthIntent(query)
  assert.deepEqual(flow.readAuthIntent(new URLSearchParams()), begun)
  assert.equal(flow.authPath('/auth/callback', query), '/auth/callback?next=%2Ftemplates%2Fdear-you&template=dear-you&favorite=ever-after')
  assert(!sessionStorage.getItem('firstpage-auth-intent').includes('do-not-store'))
  flow.finishAuthIntent(begun)
  assert.equal(flow.readAuthIntent(query).template, undefined)
})

await test('legacy test storage never restores a claimed social identity', async () => {
  api.logout()
  setVerifiedUser({ id: 'verified-server-user', name: '서버 회원', provider: 'kakao' })
  assert.equal(getSnapshot().user.provider, 'kakao')
  assert.equal(JSON.parse(localStorage.getItem('firstpage-demo-v1')).user, null)
  setVerifiedUser(null)
  const claimed = JSON.parse(localStorage.getItem('firstpage-demo-v1'))
  claimed.user = { id: 'forged-user', name: '클라이언트 주장', provider: 'kakao' }
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(claimed))
  await assert.rejects(api.setFavorite('ever-after', true), /로그인/)
  assert.equal(getSnapshot().user, null)
})

await test('cancelled onboarding cannot return a stale session to route loaders', async () => {
  const oldResponse = Promise.withResolvers()
  const logout = Promise.withResolvers()
  const anonymous = { status: 'anonymous' }
  const adopted = []
  let reads = 0
  const sessions = createSessionCoordinator(() => ++reads === 1 ? oldResponse.promise : Promise.resolve(anonymous), value => adopted.push(value))
  const beforeCancel = sessions.read()
  assert.equal(sessions.read(), beforeCancel)
  const cancellation = sessions.change(() => logout.promise)
  const nextRoute = sessions.read()
  oldResponse.resolve({ status: 'onboarding_required' })
  await Promise.resolve()
  assert.deepEqual(adopted, [])
  logout.resolve()
  await cancellation
  assert.deepEqual(await beforeCancel, anonymous)
  assert.deepEqual(await nextRoute, anonymous)
  assert.deepEqual(adopted, [anonymous])
  assert.equal(reads, 2)
})

await test('late session restoration cannot overwrite a newly saved nickname', async () => {
  const oldResponse = Promise.withResolvers()
  const original = { status: 'authenticated', user: { id: 'member', name: '이전 닉네임', provider: 'kakao' } }
  const updated = { ...original, user: { ...original.user, name: '새 닉네임' } }
  const adopted = []
  let reads = 0
  const sessions = createSessionCoordinator(() => ++reads === 1 ? oldResponse.promise : Promise.resolve(updated), value => adopted.push(value))
  const restored = sessions.read()
  await sessions.change(async () => {})
  oldResponse.resolve(original)
  assert.deepEqual(await restored, updated)
  assert.deepEqual(adopted, [updated])
})

await test('a stale failed session request rechecks the server after an unsuccessful mutation', async () => {
  const oldResponse = Promise.withResolvers()
  const actual = { status: 'authenticated', user: { id: 'member', name: '유지한 닉네임', provider: 'kakao' } }
  let reads = 0
  const sessions = createSessionCoordinator(() => ++reads === 1 ? oldResponse.promise : Promise.resolve(actual), () => {})
  const restored = sessions.read()
  await assert.rejects(sessions.change(async () => { throw new Error('logout unavailable') }), /logout unavailable/)
  oldResponse.reject(new Error('outdated request failed'))
  assert.deepEqual(await restored, actual)
  assert.equal(reads, 2)
})

await test('registration and logout run in order and session readers wait for both', async () => {
  const registration = Promise.withResolvers()
  const calls = []
  let state = { status: 'anonymous' }
  const sessions = createSessionCoordinator(async () => state, () => {})
  const joined = sessions.change(async () => {
    calls.push('registration-start')
    await registration.promise
    state = { status: 'authenticated' }
    calls.push('registration-finish')
  })
  const loggedOut = sessions.change(async () => {
    assert.equal(state.status, 'authenticated')
    calls.push('logout')
    state = { status: 'anonymous' }
  })
  let readFinished = false
  const restored = sessions.read().then(value => { readFinished = true; return value })
  await Promise.resolve()
  assert.deepEqual(calls, ['registration-start'])
  assert.equal(readFinished, false)
  registration.resolve()
  await Promise.all([joined, loggedOut])
  assert.deepEqual(await restored, { status: 'anonymous' })
  assert.deepEqual(calls, ['registration-start', 'registration-finish', 'logout'])
})

await test('published example belongs to the signed-in account and preserves edits, submissions, and deletion', async () => {
  const anonymousCount = getSnapshot().invitations.length
  assert.equal(getSnapshot().user, null)
  assert.equal(api.ensurePublishedExample(), undefined)
  assert.equal(getSnapshot().invitations.length, anonymousCount)
  await api.loginDemo()
  const before = copy(getSnapshot())
  const invitationId = api.ensurePublishedExample()
  const owned = current(invitationId)
  assert.equal(owned.ownerId, before.user.id)
  assert.equal(owned.status, 'PUBLISHED')
  assert.match(owned.publicId, /^[0-9a-f-]{36}$/)
  const live = api.getPublicInvitation(owned.publicId)
  assert.deepEqual(validateContent(owned.content, true), [])
  for (const key of ['galleryEnabled', 'parentsEnabled', 'contactsEnabled', 'accountsEnabled', 'noticesEnabled', 'guestbookEnabled']) assert.equal(live.content[key], true, key)
  assert(live.content.heroPhoto)
  assert.equal(live.content.gallery.length, Math.min(sampleContent.gallery.length + 1, 6))
  assert(live.content.gallery.every(photo => isTemplateSampleImage(photo.url)))
  assert.equal(live.content.parents.length, 4)
  assert.equal(live.content.contacts.length, 2)
  assert.equal(live.content.accounts.length, 6)
  assert.equal(live.content.notices.length, 3)
  assert.equal(live.content.interview.items.length, 3)
  assert.equal(live.content.rsvp.enabled, true)
  assert(live.content.transport.transit && live.content.transport.parking && live.content.transport.shuttle)
  assert(live.content.shareTitle && live.content.shareDescription)
  assert.deepEqual(getSnapshot().user, before.user)
  assert.deepEqual(getSnapshot().invitations.filter(invitation => invitation.id !== invitationId), before.invitations)
  assert.equal(api.getGuestbook(invitationId).length, 3)
  assert.equal(getSnapshot().responses.filter(entry => entry.invitationId === invitationId).length, 3)
  await api.submitGuestbook(invitationId, { name: '견본 테스트', message: '다시 열어도 남아 있는 메시지' })
  await api.submitRsvp(invitationId, { name: '견본 테스트', status: 'attending', side: 'groom' })
  assert.equal(api.ensurePublishedExample(), invitationId)
  assert.equal(getSnapshot().invitations.filter(invitation => invitation.id === invitationId).length, 1)
  assert.equal(api.getGuestbook(invitationId).length, 4)
  assert(getSnapshot().responses.some(entry => entry.invitationId === invitationId && entry.name === '견본 테스트'))
  const edited = copy(owned.content); edited.greeting.title = '직접 수정한 인사말'
  await api.publishInvitation(invitationId, edited, owned.version)
  api.ensurePublishedExample()
  assert.equal(current(invitationId).published.greeting.title, '직접 수정한 인사말')
  await api.closeInvitation(invitationId)
  api.ensurePublishedExample()
  assert.equal(current(invitationId).status, 'DRAFT')
  setVerifiedUser({ id: 'another-example-owner', name: '다른 회원', provider: 'kakao' })
  const otherId = api.ensurePublishedExample()
  assert.notEqual(otherId, invitationId)
  assert.equal(current(otherId).ownerId, 'another-example-owner')
  assert.equal(current(otherId).status, 'PUBLISHED')
  await api.deleteInvitation(otherId)
  api.ensurePublishedExample()
  assert.equal(current(otherId), undefined)
  setVerifiedUser(null)
})

await test('six complete template review samples are published once per owner and preserve later review actions', async () => {
  const beforeAnonymous = copy(getSnapshot())
  assert.equal(api.ensurePublishedTemplateExamples(), undefined)
  assert.deepEqual(getSnapshot(), beforeAnonymous)
  setVerifiedUser({ id: 'five-sample-owner', name: '견본 검토 회원', provider: 'kakao' })
  const before = copy(getSnapshot())
  const available = templates.filter(template => template.active)
  assert.equal(available.length, 6)
  const ids = api.ensurePublishedTemplateExamples()
  assert.equal(ids.length, 6)
  assert.equal(new Set(ids).size, 6)
  const samples = ids.map(current)
  assert.deepEqual(samples.map(sample => sample.content.templateId), available.map(template => template.id))
  assert.equal(new Set(samples.map(sample => sample.publicId)).size, 6)
  assert.deepEqual(getSnapshot().invitations.filter(invitation => !ids.includes(invitation.id)), before.invitations)
  const relatedIds = []
  for (const [index, sample] of samples.entries()) {
    const template = available[index]
    assert.equal(sample.ownerId, before.user.id)
    assert.equal(sample.status, 'PUBLISHED')
    assert.equal(sample.content.templateVersion, template.version)
    assert.equal(sample.content.font, template.font)
    assert.equal(sample.content.accent, template.accent)
    assert.equal(sample.content.heroPhoto.url, template.cover)
    assert.ok(sample.content.managementTitle.includes(template.name))
    assert.deepEqual(sample.published, sample.content)
    assert.deepEqual(validateContent(sample.content, true), [])
    assert.deepEqual(api.getPublicInvitation(sample.publicId).content, sanitizePublicContent(sample.content))
    for (const key of ['galleryEnabled', 'parentsEnabled', 'contactsEnabled', 'accountsEnabled', 'noticesEnabled', 'guestbookEnabled']) assert.equal(sample.content[key], true, key)
    assert.equal(sample.content.gallery.length, 6)
    assert.ok(sample.content.gallery.every(photo => photo.status === 'ready' && isTemplateSampleImage(photo.url)))
    assert.ok(sample.content.guestbookPhoto)
    assert.equal(sample.content.parents.length, 4)
    assert.equal(sample.content.contacts.length, 2)
    assert.equal(sample.content.accounts.length, 6)
    assert.equal(sample.content.notices.length, 3)
    assert.equal(sample.content.interview.items.length, 3)
    assert.equal(sample.content.rsvp.enabled, true)
    assert.ok(sample.content.transport.transit && sample.content.transport.parking && sample.content.transport.shuttle)
    const messages = api.getGuestbook(sample.id)
    const responses = getSnapshot().responses.filter(entry => entry.invitationId === sample.id)
    assert.equal(messages.length, 3)
    assert.equal(responses.length, 3)
    relatedIds.push(...messages.map(entry => entry.id), ...responses.map(entry => entry.id))
  }
  assert.equal(new Set(relatedIds).size, 36)
  const first = copy(getSnapshot())
  assert.deepEqual(api.ensurePublishedTemplateExamples(), ids)
  assert.deepEqual(getSnapshot(), first)
  const edited = copy(samples[0].content)
  edited.greeting.title = '견본을 확인하며 바꾼 인사말'
  await api.publishInvitation(ids[0], edited, samples[0].version)
  await api.submitGuestbook(ids[0], { name: '견본 검토 하객', message: '첫 번째 템플릿에만 남긴 메시지' })
  await api.submitRsvp(ids[0], { name: '견본 검토 하객', status: 'attending', side: 'bride' })
  await api.closeInvitation(ids[1])
  await api.deleteInvitation(ids[2])
  const reviewed = copy(getSnapshot())
  assert.deepEqual(api.ensurePublishedTemplateExamples(), ids)
  assert.deepEqual(getSnapshot(), reviewed)
  assert.equal(current(ids[0]).published.greeting.title, edited.greeting.title)
  assert.equal(api.getGuestbook(ids[0]).length, 4)
  assert.equal(api.getGuestbook(ids[3]).length, 3)
  assert.equal(current(ids[1]).status, 'DRAFT')
  assert.equal(current(ids[2]), undefined)
  setVerifiedUser({ id: 'five-sample-other-owner', name: '다른 견본 회원', provider: 'kakao' })
  const otherIds = api.ensurePublishedTemplateExamples()
  assert.equal(otherIds.length, 6)
  assert.ok(otherIds.every(id => !ids.includes(id) && current(id).ownerId === 'five-sample-other-owner'))
  assert.deepEqual(getSnapshot().invitations.filter(invitation => ids.includes(invitation.id)), reviewed.invitations.filter(invitation => ids.includes(invitation.id)))
  setVerifiedUser(null)
})

await test('template review batch reuses a valid published legacy sample without changing its content or link', async () => {
  setVerifiedUser({ id: 'five-sample-legacy-owner', name: '기존 견본 회원', provider: 'kakao' })
  const legacyId = api.ensurePublishedExample()
  const legacy = copy(current(legacyId))
  const count = getSnapshot().invitations.length
  const ids = api.ensurePublishedTemplateExamples()
  assert.ok(ids.includes(legacyId))
  assert.equal(ids.length, 6)
  assert.equal(getSnapshot().invitations.length, count + 5)
  assert.deepEqual(current(legacyId), legacy)
  assert.equal(api.getGuestbook(legacyId).length, 3)
  setVerifiedUser({ id: 'five-sample-closed-legacy-owner', name: '종료한 견본 회원', provider: 'kakao' })
  const closedId = api.ensurePublishedExample()
  await api.closeInvitation(closedId)
  const closed = copy(current(closedId))
  const newIds = api.ensurePublishedTemplateExamples()
  assert.equal(newIds.length, 6)
  assert.ok(!newIds.includes(closedId))
  assert.ok(newIds.every(id => current(id).status === 'PUBLISHED'))
  assert.deepEqual(current(closedId), closed)
  setVerifiedUser(null)
})

await test('photo review batches publish all active templates once while preserving previous invitations and later owner actions', async () => {
  const files = ['park-daisies', 'sunflower-walk', 'formal-portrait', 'studio-photobooth', 'indoor-moments', 'seaside-moments', 'wedding-drive', 'seated-vows']
  const photo = index => ({ id: `source-photo-${index}`, url: `/images/complete-examples/v1/${files[index]}.jpg`, name: `완성본 사진 ${index + 1}`, status: 'ready', focalX: 42, focalY: 57, zoom: 1.1 })
  const photos = { heroPhoto: photo(2), gallery: [0, 1, 3, 4, 5, 6].map(photo), guestbookPhoto: photo(7) }
  const available = templates.filter(template => template.active)
  const batch = { id: 'paper-photo-v1', photosByTemplate: Object.fromEntries(available.map(template => [template.id, photos])) }
  const originals = copy(photos)
  const anonymous = copy(getSnapshot())
  assert.equal(api.ensurePublishedTemplateExamples(batch), undefined)
  assert.deepEqual(getSnapshot(), anonymous)
  setVerifiedUser({ id: 'photo-review-owner', name: '사진 완성본 회원', provider: 'kakao' })
  const previousIds = api.ensurePublishedTemplateExamples()
  const before = copy(getSnapshot())
  const ids = api.ensurePublishedTemplateExamples(batch)
  assert.equal(ids.length, available.length)
  assert.equal(new Set(ids).size, available.length)
  assert(ids.every(id => !previousIds.includes(id)))
  assert.deepEqual(getSnapshot().invitations.filter(item => !ids.includes(item.id)), before.invitations)
  assert.deepEqual(getSnapshot().publishedTemplateExamples, before.publishedTemplateExamples)
  for (const [index, invitationId] of ids.entries()) {
    const invitation = current(invitationId)
    assert.equal(invitation.ownerId, 'photo-review-owner')
    assert.equal(invitation.content.templateId, available[index].id)
    assert.equal(invitation.status, 'PUBLISHED')
    assert.deepEqual(invitation.published, invitation.content)
    assert.match(invitation.content.managementTitle, /^\[사진 견본\]/)
    assert.deepEqual(validateContent(invitation.content, true), [])
    assert.deepEqual(invitation.content.heroPhoto, { ...photos.heroPhoto, id: `${invitationId}-hero` })
    assert.deepEqual(invitation.content.gallery, photos.gallery.map((item, photoIndex) => ({ ...item, id: `${invitationId}-gallery-${photoIndex + 1}` })))
    assert.deepEqual(invitation.content.guestbookPhoto, { ...photos.guestbookPhoto, id: `${invitationId}-guestbook` })
    assert.equal(api.getGuestbook(invitationId).length, 3)
    assert.equal(getSnapshot().responses.filter(entry => entry.invitationId === invitationId).length, 3)
  }
  assert.deepEqual(photos, originals, 'shared source photos must not be mutated by specimen creation')
  const created = copy(getSnapshot())
  assert.deepEqual(api.ensurePublishedTemplateExamples(batch), ids)
  assert.deepEqual(getSnapshot(), created)
  const edited = copy(current(ids[0]).content)
  edited.greeting.title = '사진 완성본에서 직접 바꾼 인사말'
  await api.publishInvitation(ids[0], edited, current(ids[0]).version)
  await api.submitGuestbook(ids[0], { name: '사진 견본 하객', message: '새 사진으로 만든 청첩장을 확인했어요' })
  await api.closeInvitation(ids[1])
  await api.deleteInvitation(ids[2])
  const reviewed = copy(getSnapshot())
  assert.deepEqual(api.ensurePublishedTemplateExamples(batch), ids)
  assert.deepEqual(getSnapshot(), reviewed)
  assert.equal(current(ids[0]).published.greeting.title, edited.greeting.title)
  assert.equal(api.getGuestbook(ids[0]).length, 4)
  assert.equal(current(ids[1]).status, 'DRAFT')
  assert.equal(current(ids[2]), undefined)
  assert.deepEqual(api.ensurePublishedTemplateExamples(), previousIds, 'new photo batch must not replace the earlier illustration markers')
  setVerifiedUser({ id: 'photo-review-other-owner', name: '다른 사진 완성본 회원', provider: 'kakao' })
  const otherIds = api.ensurePublishedTemplateExamples(batch)
  assert.equal(otherIds.length, available.length)
  assert(otherIds.every(id => !ids.includes(id) && current(id).ownerId === 'photo-review-other-owner'))
  assert.deepEqual(getSnapshot().invitations.filter(item => ids.includes(item.id)), reviewed.invitations.filter(item => ids.includes(item.id)))
  await api.withdraw()
  assert.equal(getSnapshot().publishedTemplateExampleBatches['photo-review-other-owner'], undefined)
  assert.deepEqual(getSnapshot().publishedTemplateExampleBatches['photo-review-owner']['paper-photo-v1'], Object.fromEntries(available.map((template, index) => [template.id, ids[index]])))
  setVerifiedUser(null)
})

await test('registered unedited legacy samples refresh both copies without replacing photos, links or guest data', () => {
  const original = copy(getSnapshot())
  const ownerId = 'legacy-sample-refresh-owner'
  const makeLegacy = (id, version = 1) => {
    const { invitation } = createCompleteSample({ ownerId, invitationId: id, publicId: `${id}-public` })
    invitation.version = version
    for (const body of [invitation.content, invitation.published]) {
      body.contacts.forEach(person => { person.phone = '010-0000-0000' })
      body.accounts.forEach(account => { account.bank = '견본은행'; account.number = '000-0000-0000' })
      body.interview.title = '두 사람의 이야기'
    }
    return invitation
  }
  const source = makeLegacy('legacy-sample-refresh')
  const edited = makeLegacy('legacy-sample-edited', 2)
  const untracked = makeLegacy('legacy-sample-untracked')
  const response = { id: 'legacy-refresh-response', invitationId: source.id, name: '하객', side: 'bride', status: 'attending', createdAt: '2026-10-25T03:00:00Z' }
  const message = { id: 'legacy-refresh-message', invitationId: source.id, name: '하객', message: '축하해요!', createdAt: response.createdAt }
  const batch = {
    ...original,
    invitations: [...original.invitations, source, edited, untracked],
    publishedTemplateExampleBatches: { ...original.publishedTemplateExampleBatches, [ownerId]: { 'paper-photo-v1': { 'our-moment': source.id, 'paper-cover': edited.id } } },
    responses: [...original.responses, response],
    guestbook: [...original.guestbook, message],
  }
  try {
    localStorage.setItem('firstpage-demo-v1', JSON.stringify(batch))
    setVerifiedUser({ id: ownerId, name: '견본 검수', provider: 'kakao' })
    const refreshed = current(source.id)
    assert.equal(refreshed.version, 2)
    assert.equal(refreshed.publicId, source.publicId)
    assert.deepEqual(refreshed.published, refreshed.content)
    assert.deepEqual(refreshed.content.gallery, source.content.gallery)
    assert.deepEqual(refreshed.content.heroPhoto, source.content.heroPhoto)
    assert.deepEqual(refreshed.content.guestbookPhoto, source.content.guestbookPhoto)
    assert.ok(api.getPublicInvitation(source.publicId).content.accounts.every(account => account.bank === '카카오뱅크'))
    assert.ok(refreshed.content.contacts.every(person => person.phone !== '010-0000-0000'))
    assert.equal(refreshed.content.interview.title, '이야기를 들려드려요')
    assert.deepEqual(current(edited.id), edited)
    assert.deepEqual(current(untracked.id), untracked)
    assert.deepEqual(getSnapshot().responses.find(entry => entry.id === response.id), response)
    assert.deepEqual(getSnapshot().guestbook.find(entry => entry.id === message.id), message)
    setVerifiedUser(null)
    assert.deepEqual(current(source.id), refreshed, 'reading a second time does not refresh the same sample')
  } finally {
    localStorage.setItem('firstpage-demo-v1', JSON.stringify(original))
    setVerifiedUser(null)
  }
})

await test('template palettes replace legacy or tampered colors without changing fields, photos, or chosen fonts', () => {
  const complete = createCompleteSample({ ownerId: 'palette-owner', invitationId: 'palette-example', publicId: 'palette-public' }).invitation.content
  for (const template of templates) {
    for (const legacyAccent of ['#a25765', '#A25765', '#000000']) {
      const source = { ...copy(complete), templateId: template.id, templateVersion: template.version, font: 'nanum-sonpyeonjice', accent: legacyAccent }
      const before = copy(source)
      const normalized = normalizeInvitationContent(source)
      assert.deepEqual(normalized, { ...before, accent: template.accent }, template.id)
      assert.deepEqual(source, before, 'normalization must not mutate the caller')
      assert.equal(sanitizePublicContent(source).accent, template.accent)
      assert.deepEqual(validateContent(normalized, true), [], template.id)
      if (legacyAccent.toLowerCase() !== template.accent.toLowerCase()) assert(validateContent(source, true).some(issue => issue.field === 'accent'), template.id)
    }
  }
  const unavailable = { ...copy(sampleContent), templateId: 'unavailable-template', accent: '#000000' }
  assert.equal(normalizeInvitationContent(unavailable).accent, '#000000')
  assert(validateContent(unavailable, true).some(issue => issue.field === 'templateId'))
  const wrongVersion = { ...copy(sampleContent), templateVersion: 999, accent: '#000000' }
  assert.equal(normalizeInvitationContent(wrongVersion).accent, '#000000')
  assert(validateContent(wrongVersion, true).some(issue => issue.field === 'templateId'))
})

await test('every available template creates, saves, publishes, and changes design with the existing input schema', async () => {
  await api.loginDemo()
  const originalIds = ['our-moment']
  assert(originalIds.every(id => templates.some(template => template.id === id && template.active)))
  const complete = createCompleteSample({ ownerId: 'palette-owner', invitationId: 'palette-example', publicId: 'palette-public' }).invitation.content
  const expectedKeys = ['managementTitle', 'groomName', 'brideName', 'date', 'time', 'venueName', 'hall', 'address', 'placeId', 'lat', 'lng', 'locationConfirmed', 'greeting', 'heroPhoto', 'gallery', 'galleryEnabled', 'parents', 'parentsEnabled', 'contacts', 'contactsEnabled', 'accounts', 'accountsEnabled', 'transport', 'notices', 'noticesEnabled', 'interview', 'rsvp', 'guestbookEnabled', 'guestbookPhoto', 'templateId', 'templateVersion', 'font', 'accent', 'shareTitle', 'shareDescription'].sort()
  const chosenFont = 'lee-seoyun'
  for (const template of templates.filter(template => template.active)) {
    const draft = await api.createInvitation(template.id)
    assert.equal(draft.content.templateId, template.id)
    assert.equal(draft.content.templateVersion, template.version)
    assert.equal(draft.content.font, template.font)
    assert.equal(draft.content.accent, template.accent)
    assert.deepEqual(Object.keys(draft.content).sort(), expectedKeys, 'all templates share one user input schema')
    const changed = { ...copy(complete), templateId: template.id, templateVersion: template.version, font: chosenFont, accent: '#FFFFFF' }
    const saved = await api.saveInvitation(draft.id, changed, draft.version)
    const expected = { ...copy(changed), accent: template.accent }
    assert.deepEqual(saved.content, expected, template.id)
    const published = await api.publishInvitation(saved.id, saved.content, saved.version)
    assert.deepEqual(published.published, expected, template.id)
    assert.deepEqual(api.getPublicInvitation(published.publicId).content, sanitizePublicContent(expected), template.id)
  }
})

await test('legacy browser drafts and published snapshots adopt the template palette without losing selected fonts or content', async () => {
  const legacy = copy(getSnapshot())
  const record = legacy.invitations.find(invitation => invitation.ownerId === legacy.user.id && invitation.published)
  const template = templates.find(template => template.id === record.content.templateId && template.version === record.content.templateVersion)
  const expectedDraft = { ...copy(record.content), accent: template.accent }
  const expectedPublished = { ...copy(record.published), accent: template.accent }
  record.content.accent = '#A25765'
  record.published.accent = '#000000'
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  await api.updateProfile('템플릿 팔레트 회원')
  const restored = current(record.id)
  assert.deepEqual(restored.content, expectedDraft)
  assert.deepEqual(restored.published, expectedPublished)
  assert.equal(restored.version, record.version)
  assert.equal(restored.publicId, record.publicId)
  assert.equal(api.getPublicInvitation(record.publicId).content.font, expectedPublished.font)
  const persisted = JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(invitation => invitation.id === record.id)
  assert.equal(persisted.content.accent, template.accent)
  assert.equal(persisted.published.accent, template.accent)
})

await test('font picker offers nine choices and excludes the removed families', () => {
  assert.equal(selectableFontOptions.length, 9)
  const names = selectableFontOptions.map(font => font.label)
  assert.deepEqual(names, [...names].sort((a,b) => a.localeCompare(b,'ko')))
  for (const id of ['kim-jung-chul-script-regular', 'kim-jung-chul-script-bold', 'kim-jung-chul-script-light', 'gamja-flower', 'gowun-dodum']) {
    assert.equal(getFontPickerOptions(id).length, 9)
    assert.ok(!getFontPickerOptions(id).some(option => option.id === id))
    assert.equal(normalizeInvitationContent({ ...copy(sampleContent), font:id }).font,'cafe24-oneprettynight')
    assert.ok(fontFamily(id).includes('Cafe24 Oneprettynight'))
  }
  for (const template of templates) {
    const expectedFont = template.id === 'heart-note' ? 'lee-seoyun' : 'cafe24-oneprettynight'
    assert.equal(template.font, expectedFont)
    assert.equal(createEmptyContent(template.id).font, expectedFont)
  }
})

await test('removed Cafe24 Shiningstar stays out of the picker while saved invitations retain its font', () => {
  const font = 'cafe24-shiningstar'
  assert.ok(!selectableFontOptions.some(option => option.id === font))
  assert.ok(!getFontPickerOptions(font).some(option => option.id === font))
  assert.equal(getFontPickerOptions(font).length, 9)
  const content = { ...copy(sampleContent), font }
  assert.equal(normalizeInvitationContent(content).font, font)
  assert.deepEqual(validateContent(content, true), [])
  assert.ok(fontFamily(font).startsWith('"Cafe24 Shiningstar"'))
})

await test('removed Nanum pen and brush remain valid in saved invitations without returning to the picker', async () => {
  await api.loginDemo()
  for (const font of ['handwriting', 'nanum-brush']) {
    assert.ok(!selectableFontOptions.some(option => option.id === font))
    assert.ok(!getFontPickerOptions(font).some(option => option.id === font))
    const content = { ...copy(sampleContent), font }
    assert.equal(normalizeInvitationContent(content).font, font)
    assert.deepEqual(validateContent(content, true), [])
    const draft = await api.createInvitation('our-moment')
    const published = await api.publishInvitation(draft.id, content, draft.version)
    assert.equal(api.getPublicInvitation(published.publicId).content.font, font)
  }
})

await test('requested publisher fonts use intact local originals and retain their IDs through save and publication', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/fonts/publisher-fonts.json', import.meta.url), 'utf8'))
  const css = await readFile(new URL('../src/styles/fonts.css', import.meta.url), 'utf8')
  assert.deepEqual(manifest.fonts.map(font => font.id), ['chosun-gulim', 'lee-seoyun', 'kyobo-handwriting-2025'])
  await api.loginDemo()
  for (const font of manifest.fonts) {
    assert.ok(selectableFontOptions.some(option => option.id === font.id))
    assert.ok(fontFamily(font.id).startsWith(`"${font.family}"`))
    assert.ok(css.includes(`font-family: '${font.family}';`))
    assert.ok(css.includes(`url('/fonts/${font.file}') format('${font.format}')`))
    const bytes = await readFile(new URL(`../public/fonts/${font.file}`, import.meta.url))
    assert.equal(bytes.length, font.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), font.sha256)
    assert.equal(bytes.subarray(0, 4).toString('hex'), font.format === 'opentype' ? '4f54544f' : '00010000')
    assert.equal(font.hangulSyllables, 11172)
    assert.ok((await readFile(new URL(`../public/fonts/${font.license}`, import.meta.url), 'utf8')).includes('2026-11-03'))
    const content = { ...copy(sampleContent), font: font.id }
    assert.deepEqual(validateContent(content, true), [])
    const draft = await api.createInvitation('our-moment')
    const saved = await api.saveInvitation(draft.id, content, draft.version)
    const published = await api.publishInvitation(saved.id, saved.content, saved.version)
    assert.equal(api.getPublicInvitation(published.publicId).content.font, font.id)
  }
})

await test('all 25 retained reference handwriting fonts have valid local assets, licenses, and publishable IDs', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/fonts/handwriting-catalog.json', import.meta.url), 'utf8'))
  const css = await readFile(new URL('../src/styles/fonts.css', import.meta.url), 'utf8')
  assert.equal(manifest.fonts.length, 25)
  assert.equal(new Set(manifest.fonts.map(font => font.id)).size, 25)
  assert.equal(fontOptions.length, 35)
  for (const font of manifest.fonts) {
    const option = fontOptions.find(option => option.id === font.id)
    assert.ok(option, font.id)
    assert.equal(option.category, 'handwriting')
    assert.ok(option.family.startsWith(`"${font.family}"`), font.id)
    assert.ok(css.includes(`font-family: '${font.family}';`), font.id)
    assert.ok(css.includes(`url('/fonts/${font.file}')`), font.id)
    const bytes = await readFile(new URL(`../public/fonts/${font.file}`, import.meta.url))
    assert.equal(bytes.subarray(0, 4).toString(), 'wOF2', font.id)
    assert.equal(bytes.length, font.bytes, font.id)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), font.sha256, font.id)
    assert.ok((await readFile(new URL(`../public/fonts/${font.license}`, import.meta.url))).length > 100, font.id)
    assert.ok(font.hangulSyllables >= 2350, font.id)
    assert.deepEqual(validateContent({ ...copy(sampleContent), font: font.id }, true), [], font.id)
  }
})

await test('owners delete only the selected message and guests may post the same content again', async () => {
  await api.loginDemo()
  const firstDraft = await api.createInvitation('our-moment')
  const first = await api.publishInvitation(firstDraft.id, copy(sampleContent), firstDraft.version)
  const secondDraft = await api.createInvitation('our-moment')
  const second = await api.publishInvitation(secondDraft.id, copy(sampleContent), secondDraft.version)
  const input = { name: '친구', message: '같은 축하 메시지' }
  await api.submitGuestbook(first.id, input)
  await api.submitGuestbook(first.id, input)
  await api.submitGuestbook(second.id, { name: '다른 청첩장 친구', message: '다른 청첩장 메시지' })
  const [target, remaining] = api.getGuestbook(first.id)
  const other = api.getGuestbook(second.id)[0]
  api.logout()
  await assert.rejects(api.deleteGuestbookAsOwner(first.id, target.id), /접근/)
  setVerifiedUser({ id: 'other-book-owner', name: '다른 회원', provider: 'kakao' })
  await assert.rejects(api.deleteGuestbookAsOwner(first.id, target.id), /접근/)
  assert.equal(api.getGuestbook(first.id).length, 2)
  setVerifiedUser(null)
  await api.loginDemo()
  await assert.rejects(api.deleteGuestbookAsOwner(first.id, other.id), /찾을 수 없/)
  await api.deleteGuestbookAsOwner(first.id, target.id)
  assert.deepEqual(api.getGuestbook(first.id).map(entry => entry.id), [remaining.id])
  assert(!ownerGuestbook(getSnapshot()).some(entry => entry.id === target.id))
  const stored = JSON.parse(localStorage.getItem('firstpage-demo-v1'))
  assert(!stored.guestbook.some(entry => entry.id === target.id))
  assert.equal('deletedGuestbookRequests' in stored, false)
  await api.submitGuestbook(first.id, input)
  const [reposted] = api.getGuestbook(first.id)
  assert.equal(api.getGuestbook(first.id).length, 2)
  assert.notEqual(reposted.id, target.id)
  assert.notEqual(reposted.id, remaining.id)
  assert.equal(reposted.name, input.name)
  assert.equal(reposted.message, input.message)
  await api.closeInvitation(first.id)
  await api.deleteGuestbookAsOwner(first.id, remaining.id)
  await api.deleteGuestbookAsOwner(first.id, reposted.id)
  assert(!ownerGuestbook(getSnapshot()).some(entry => entry.invitationId === first.id))
  assert.equal(api.getGuestbook(second.id)[0].id, other.id)
  await api.deleteInvitation(first.id)
  await api.deleteGuestbookAsOwner(second.id, other.id)
  await api.withdraw()
  assert.equal('deletedGuestbookRequests' in JSON.parse(localStorage.getItem('firstpage-demo-v1')), false)
  setVerifiedUser(null)
})

await test('wedding countdown uses the Korean ceremony time and rolls days, hours, minutes, and seconds correctly', () => {
  const target = Date.parse('2027-05-22T12:30:00+09:00')
  const interval = (208 * 86400 + 10 * 3600 + 8 * 60 + 7) * 1000
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target - interval), { phase: 'upcoming', days: 208, hours: 10, minutes: 8, seconds: 7 })
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target - 86400000), { phase: 'upcoming', days: 1, hours: 0, minutes: 0, seconds: 0 })
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target - 86399000), { phase: 'upcoming', days: 0, hours: 23, minutes: 59, seconds: 59 })
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target - 3600000), { phase: 'upcoming', days: 0, hours: 1, minutes: 0, seconds: 0 })
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target - 3599000), { phase: 'upcoming', days: 0, hours: 0, minutes: 59, seconds: 59 })
  assert.equal(getWeddingCountdown('2027-05-22', '12:30', target - 1).seconds, 1)
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', Date.parse('2027-05-21T15:00:00Z')), { phase: 'upcoming', days: 0, hours: 12, minutes: 30, seconds: 0 })
  assert.deepEqual(getWeddingCountdown('2028-02-29', '00:00', Date.parse('2028-02-28T23:59:59+09:00')), { phase: 'upcoming', days: 0, hours: 0, minutes: 0, seconds: 1 })
})

await test('written wedding D-day follows Korean calendar dates instead of rounding the hours until the ceremony', () => {
  assert.equal(getWeddingDaysUntil('2027-05-22', Date.parse('2027-05-21T00:00:00+09:00')), 1)
  assert.equal(getWeddingDaysUntil('2027-05-22', Date.parse('2027-05-21T14:59:59.999Z')), 1)
  assert.equal(getWeddingDaysUntil('2027-05-22', Date.parse('2027-05-21T15:00:00Z')), 0)
  assert.equal(getWeddingDaysUntil('2027-05-22', Date.parse('2027-05-22T23:59:59+09:00')), 0)
  assert.equal(getWeddingDaysUntil('2027-05-22', Date.parse('2027-05-23T00:00:00+09:00')), 0)
  assert.equal(getWeddingDaysUntil('2028-01-01', Date.parse('2027-12-31T23:59:59+09:00')), 1)
  assert.equal(getWeddingDaysUntil('2028-03-01', Date.parse('2028-02-28T23:00:00+09:00')), 2)
  for (const date of ['', '2027-02-29', '2027-04-31', '2027-5-22']) assert.equal(getWeddingDaysUntil(date, Date.now()), null)
  assert.equal(getWeddingDaysUntil('2027-05-22', Number.NaN), null)
})

await test('countdown waits for valid dates and times and replaces expired timers with same-day or later messages', () => {
  const target = Date.parse('2027-05-22T12:30:00+09:00')
  for (const [date, time] of [['', '12:30'], ['2027-05-22', ''], ['2027-02-29', '12:30'], ['2027-04-31', '12:30'], ['2027-05-22', '24:00'], ['2027-05-22', '12:60']]) assert.equal(getWeddingCountdown(date, time, target), null)
  assert.equal(getWeddingCountdown('2027-05-22', '12:30', Number.NaN), null)
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', target), { phase: 'today', days: 0, hours: 0, minutes: 0, seconds: 0 })
  assert.equal(getWeddingCountdown('2027-05-22', '12:30', Date.parse('2027-05-22T23:59:59+09:00')).phase, 'today')
  assert.deepEqual(getWeddingCountdown('2027-05-22', '12:30', Date.parse('2027-05-23T00:00:00+09:00')), { phase: 'past', days: 0, hours: 0, minutes: 0, seconds: 0 })
})

await test('six available templates retain complete fixed palettes and retired design metadata', () => {
  assert.deepEqual(templates.filter(template => template.active).map(template => template.id), ['our-moment', 'paper-cover', 'photo-letter', 'quiet-vow', 'sage-frame', 'heart-note'])
  assert.deepEqual(templates.slice(0, 4).map(t => [t.id, t.version]), [['ever-after', 1], ['blooming-day', 1], ['our-moment', 1], ['dear-you', 1]])
  assert.equal(new Set(templates.map(t => t.id)).size, 15)
  const added = templates.filter(t => t.layout && t.active)
  assert.equal(added.length, 5)
  assert.equal(new Set(added.map(t => t.layout)).size, 5)
  assert.equal(new Set(added.map(t => t.accent)).size, 5)
  for (const template of added) {
    assert.ok(fontOptions.some(font => font.id === template.font), template.id)
    for (const color of [template.background, template.accent, ...Object.values(template.palette)]) assert.match(color, /^#[0-9a-f]{6}$/i, template.id)
    const empty = createEmptyContent(template.id)
    assert.equal(empty.font, template.font)
    assert.equal(empty.accent, template.accent)
  }
})

await test('removed templates cannot be newly selected while their saved invitation data remains usable', async () => {
  await api.loginDemo()
  for (const templateId of ['green-canopy', 'panel-poster', 'blooming-day', 'polaroid-note', 'with-love', 'ever-after', 'dear-you', 'our-cinema', 'date-stack']) {
    assert.equal(templates.find(template => template.id === templateId).active, false)
    await assert.rejects(api.createInvitation(templateId), /사용할 수 없는/)
    await assert.rejects(api.setFavorite(templateId, true), /더 이상/)
    const original = await api.createInvitation('our-moment')
    const content = { ...copy(sampleContent), templateId, accent: templates.find(template => template.id === templateId).accent, font: 'gowun-batang' }
    await assert.rejects(api.saveInvitation(original.id, content, original.version), /더 이상 선택/)
    const legacy = copy(getSnapshot())
    legacy.invitations.find(invitation => invitation.id === original.id).content = content
    localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
    await api.updateProfile('기존 청첩장 보존')
    const saved = await api.saveInvitation(original.id, content, original.version)
    assert.deepEqual(saved.content, normalizeInvitationContent(content), 'retirement must preserve authored content and photos')
    const published = await api.publishInvitation(saved.id, saved.content, saved.version)
    assert.equal(published.publicId, original.publicId)
    assert.deepEqual(api.getPublicInvitation(published.publicId).content, sanitizePublicContent(content))
    assert.equal(api.getPublicInvitation(published.publicId).content.templateId, templateId)
    assert.equal(api.getPublicInvitation(published.publicId).content.font, 'gowun-batang')
  }
})

await test('each selectable template has its own presentation while retaining every shared content section', () => {
  const active = templates.filter(template => template.active)
  const expected = ['greeting', 'contacts', 'calendar', 'gallery', 'interview', 'location', 'notices', 'accounts', 'rsvp', 'guestbook'].sort()
  assert.equal(new Set(active.map(template => getTemplatePresentation(template.id).style)).size, active.length)
  assert.equal(new Set(active.map(template => getTemplatePresentation(template.id).sections.join(','))).size, active.length)
  for (const template of active) assert.deepEqual([...getTemplatePresentation(template.id).sections].sort(), expected, template.id)
})

await test('only exact former example photo URLs migrate while uploads and photo adjustments stay intact', () => {
  const expectedUrls = [
    sampleImages.bouquet.url,
    sampleImages.openArms.url,
    sampleImages.weddingWave.url,
    sampleImages.standingEmbrace.url,
  ]
  const personalUrls = [
    'data:image/png;base64,dXNlci1waG90bw==',
    'blob:https://firstpage.example/user-photo',
    'https://photos.example/images/wedding-1.jpg',
    '/uploads/wedding-1.jpg',
    '/images/wedding-10.jpg',
    '/images/wedding-1.JPG',
    '/images/wedding-1.jpg?original=true',
    '/images/wedding-1.jpg#crop',
  ]
  const source = createCompleteSample({ ownerId: 'image-owner', invitationId: 'image-example', publicId: 'image-public' }).invitation.content
  const photo = (url, index) => ({ id: `existing-photo-${index}`, url, name: `기존 사진 ${index}`, status: 'ready', focalX: 17 + index, focalY: 82 - index, zoom: 1.35 })
  source.heroPhoto = photo('/images/wedding-1.jpg', 0)
  source.gallery = [...expectedUrls.map((_, index) => photo(`/images/wedding-${index + 1}.jpg`, index + 1)), ...personalUrls.map((url, index) => photo(url, index + 5))]
  source.font = 'lee-seoyun'
  const before = copy(source)
  const result = normalizeInvitationContent(source)
  assert.equal(result.heroPhoto.url, expectedUrls[0])
  const adjustments = ({ id, focalX, focalY, zoom, status }) => ({ id, focalX, focalY, zoom, status })
  assert.deepEqual(adjustments(result.heroPhoto), adjustments(before.heroPhoto))
  for (let index = 0; index < expectedUrls.length; index++) {
    assert.equal(result.gallery[index].url, expectedUrls[index])
    assert.deepEqual(adjustments(result.gallery[index]), adjustments(before.gallery[index]))
  }
  assert.deepEqual(result.gallery.slice(4), before.gallery.slice(4), 'user photo URLs and metadata must be preserved')
  const { heroPhoto: _oldHero, gallery: _oldGallery, ...oldFields } = before
  const { heroPhoto: _newHero, gallery: _newGallery, ...newFields } = result
  assert.deepEqual(newFields, oldFields)
  assert.deepEqual(source, before, 'migration must not mutate the caller')
  assert.deepEqual(normalizeInvitationContent(result), result, 'migration must be idempotent')
})

await test('retired color and polished monochrome examples migrate exactly to the approved pen sketches without touching personal photos', async () => {
  const oldColorExamples = [
    ['formal-standing.png', 'bouquet'],
    ['casual-walk.png', 'openArms'],
    ['bubble-moment.png', 'weddingWave'],
    ['casual-walk-wide.png', 'standingEmbrace'],
    ['casual-walk-wide-alt.png', 'backToBack'],
    ['piggyback.png', 'standingEmbrace'],
    ['waving.png', 'weddingWave'],
    ['camera-moment.png', 'leaningBouquet'],
  ]
  const penSketchFiles = [
    ['bouquet-standing.png', 'bouquet'],
    ['back-to-back.png', 'backToBack'],
    ['wedding-wave.png', 'weddingWave'],
    ['open-arms-walk.png', 'openArms'],
    ['leaning-bouquet.png', 'leaningBouquet'],
    ['bob-bride-bouquet.png', 'bobBride'],
    ['casual-close-embrace.png', 'casualEmbrace'],
    ['standing-embrace.png', 'standingEmbrace'],
    ['seated-couple.png', 'seated'],
    ['cycling-together.png', 'cycling'],
  ]
  const replacements = [
    ...oldColorExamples.map(([file, key]) => [`/images/template-samples/${file}`, sampleImages[key].url]),
    ...penSketchFiles.map(([file, key]) => [`/images/template-samples/monochrome-v1/${file}`, sampleImages[key].url]),
  ]
  const personalUrls = [
    'https://photos.example/images/template-samples/formal-standing.png',
    '/uploads/formal-standing.png',
    '/images/template-samples/formal-standing.png?original=true',
    '/images/template-samples/monochrome-v1/bouquet-standing.png#crop',
    '/images/template-samples/monochrome-v1/BOUQUET-standing.png',
    'data:image/png;base64,bW9ub2Nocm9tZS12MQ==',
    'blob:https://firstpage.example/formal-standing.png',
  ]
  const photo = (url, index) => ({ id: `migration-photo-${index}`, url, name: `기존 사진 ${index}`, status: 'ready', focalX: 23, focalY: 71, zoom: 1.7 })
  const source = copy(sampleContent)
  source.heroPhoto = photo(replacements[0][0], 'hero')
  source.guestbookPhoto = photo(replacements.at(-1)[0], 'guestbook')
  source.gallery = [...replacements.map(([url], index) => photo(url, index)), ...personalUrls.map((url, index) => photo(url, `personal-${index}`))]
  const before = copy(source)
  const normalized = normalizeInvitationContent(source)
  for (const [index, [oldUrl, newUrl]] of replacements.entries()) {
    assert.equal(normalized.gallery[index].url, newUrl)
    assert.equal(isTemplateSampleImage(oldUrl), false)
    assert.equal(isTemplateSampleImage(newUrl), true)
    const { url: _oldUrl, name: _oldName, ...oldMetadata } = before.gallery[index]
    const { url: _newUrl, name: _newName, ...newMetadata } = normalized.gallery[index]
    assert.deepEqual(newMetadata, oldMetadata, oldUrl)
    await assert.rejects(readFile(new URL(`../public${oldUrl}`, import.meta.url)), { code: 'ENOENT' }, 'retired app-owned illustration files must be removed')
  }
  assert.equal(normalized.heroPhoto.url, replacements[0][1])
  assert.equal(normalized.guestbookPhoto.url, replacements.at(-1)[1])
  assert.deepEqual(normalized.gallery.slice(replacements.length), before.gallery.slice(replacements.length))
  assert.equal(normalized.gallery.length, before.gallery.length, 'migration must never trim existing pictures')
  assert.deepEqual(source, before)
  assert.deepEqual(normalizeInvitationContent(normalized), normalized)
})

await test('opaque monochrome and color examples migrate to matching transparent versions without altering user photo data', () => {
  for (const [key, mono] of Object.entries(sampleImages)) {
    const color = colorSampleImages[key]
    for (const [current, folder] of [[mono, 'monochrome-v2'], [color, 'color-v1']]) {
      const oldUrl = current.url.replace(/\/(monochrome|color)-transparent-v1\//, `/${folder}/`)
      const photo = { id: `saved-${key}-${folder}`, url: oldUrl, name: '기존 예시', status: 'ready', focalX: 21, focalY: 67, zoom: 1.6 }
      const source = copy(sampleContent)
      source.heroPhoto = copy(photo)
      source.guestbookPhoto = copy(photo)
      source.gallery = [copy(photo)]
      const normalized = normalizeInvitationContent(source)
      for (const result of [normalized.heroPhoto, normalized.guestbookPhoto, ...normalized.gallery]) {
        assert.deepEqual(result, { ...photo, ...current })
        assert.equal(isTemplateSampleImage(result.url), true)
      }
      assert.equal(isTemplateSampleImage(oldUrl), false)
      assert.deepEqual(normalizeInvitationContent(normalized), normalized)
      assert.equal(source.heroPhoto.url, oldUrl)
      for (const personalUrl of [`https://photos.example${oldUrl}`, `${oldUrl}?user-upload=1`, `${oldUrl}#original`, `data:image/png;base64,${key}`, `blob:https://firstpage.example/${key}`]) {
        source.heroPhoto = { ...photo, url: personalUrl }
        assert.deepEqual(normalizeInvitationContent(source).heroPhoto, source.heroPhoto)
        assert.equal(isTemplateSampleImage(personalUrl), false)
      }
    }
  }
})

await test('template examples use all ten approved transparent color PNGs while new user drafts keep photos empty', async () => {
  const original = copy(sampleContent)
  assert.equal(Object.keys(colorSampleImages).length, 10)
  const usedByActiveSamples = new Set()
  const weddingCovers = new Set([
    colorSampleImages.standingEmbrace.url,
    colorSampleImages.bouquet.url,
    colorSampleImages.backToBack.url,
    colorSampleImages.weddingWave.url,
    colorSampleImages.leaningBouquet.url,
    colorSampleImages.bobBride.url,
  ])
  for (const image of Object.values(colorSampleImages)) {
    assert(image.url.startsWith('/images/template-samples/color-transparent-v1/'), image.url)
    const bytes = await readFile(new URL(`../public${image.url}`, import.meta.url))
    assert.deepEqual(bytes.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), image.url)
    assert.equal(bytes.subarray(12, 16).toString(), 'IHDR', image.url)
    assert(bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0, image.url)
  }
  for (const template of templates) {
    const content = getTemplateSampleContent(template)
    assert.equal(content.templateId, template.id)
    assert.equal(content.templateVersion, template.version)
    assert.equal(content.font, template.font)
    assert.equal(content.heroPhoto.url, template.cover)
    assert.equal(isTemplateSampleImage(content.heroPhoto.url), true)
    assert.equal(content.gallery.length, 6)
    assert.equal(new Set(content.gallery.map(photo => photo.url)).size, 6)
    assert(content.gallery.every(photo => isTemplateSampleImage(photo.url) && photo.url !== template.cover))
    assert(![content.heroPhoto, ...content.gallery].some(photo => photo.url === content.guestbookPhoto.url), 'guestbook art must be distinct from cover and gallery')
    assert.equal(content.guestbookPhoto.id, 'sample-guestbook')
    assert.equal(content.guestbookEnabled, true)
    const empty = createEmptyContent(template.id)
    assert.equal(empty.heroPhoto, null)
    assert.deepEqual(empty.gallery, [])
    assert.equal(empty.guestbookPhoto, null)
    assert.equal(empty.guestbookEnabled, false)
    if (template.active) {
      assert(weddingCovers.has(template.cover), `${template.id} must use a wedding illustration for its cover`)
      usedByActiveSamples.add(content.heroPhoto.url)
      content.gallery.forEach(photo => usedByActiveSamples.add(photo.url))
    }
    content.heroPhoto.url = 'data:image/png;base64,personal'
    content.gallery[0].name = '사용자가 바꾼 이름'
    content.guestbookPhoto.name = '사용자가 바꾼 방명록 사진'
  }
  assert.deepEqual([...usedByActiveSamples].sort(), Object.values(colorSampleImages).map(image => image.url).sort(), 'the selectable samples must collectively show all ten new illustrations')
  assert.deepEqual(sampleContent, original, 'preview instances must not share mutable photo data')
})

await test('every template preview is complete and active database exports exactly match the displayed content', async () => {
  const sourceBefore = copy(sampleContent)
  const manifest = JSON.parse(await readFile(new URL('../docs/backend/template-previews/manifest.json', import.meta.url), 'utf8'))
  const rows = JSON.parse(await readFile(new URL('../docs/backend/template-previews/template-rows.json', import.meta.url), 'utf8'))
  assert.deepEqual(manifest.map(item => item.code), templates.filter(item => item.active).map(item => item.id))
  assert.deepEqual(rows.map(item => item.code), manifest.map(item => item.code))
  const assertFilled = (value, path) => {
    assert.notEqual(value, null, path)
    if (typeof value === 'string') assert(value.trim(), path)
    if (Array.isArray(value)) assert(value.length, path)
    if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) assertFilled(child, `${path}.${key}`)
  }
  for (const template of templates) {
    const preview = getTemplateSampleContent(template)
    const before = copy(preview)
    assert.deepEqual(Object.keys(preview).sort(), Object.keys(sampleContent).sort(), template.id)
    assert.deepEqual(validateContent(preview, true), [], template.id)
    assertFilled(preview, template.id)
    for (const key of ['galleryEnabled', 'parentsEnabled', 'contactsEnabled', 'accountsEnabled', 'noticesEnabled', 'guestbookEnabled']) assert.equal(preview[key], true, `${template.id}.${key}`)
    for (const key of ['greeting', 'transport', 'interview', 'rsvp']) assert.equal(preview[key].enabled, true, `${template.id}.${key}`)
    for (const [key, count] of [['gallery', 6], ['parents', 4], ['contacts', 2], ['accounts', 6], ['notices', 3]]) assert.equal(preview[key].length, count, `${template.id}.${key}`)
    assert.equal(preview.interview.items.length, 3)
    const photos = [preview.heroPhoto, ...preview.gallery, preview.guestbookPhoto]
    assert.equal(new Set(photos.map(photo => photo.url)).size, 8)
    assert.equal(new Set(photos.map(photo => photo.id)).size, 8)
    assert(photos.every(photo => photo.status === 'ready' && isTemplateSampleImage(photo.url)))
    const phones = [...preview.contacts, ...preview.parents]
    assert(phones.every(person => person.public && /^010-\d{4}-\d{4}$/.test(person.phone) && person.phone !== '010-0000-0000'))
    assert.equal(new Set(phones.map(person => person.phone)).size, phones.length)
    assert(preview.accounts.every(account => account.bank === '카카오뱅크' && /^3333-\d{2}-\d{7}$/.test(account.number)))
    assert.equal(new Set(preview.accounts.map(account => account.number)).size, preview.accounts.length)
    if (template.active) {
      const record = manifest.find(item => item.code === template.id)
      assert.equal(record.defaultFontKey, template.font)
      assert.equal(record.coverUrl, template.cover)
      assert.equal(record.isSelectable, true)
      assert(!Object.hasOwn(record, 'id'), 'database Long IDs must not be invented by the frontend')
      const exported = JSON.parse(await readFile(new URL(`../docs/backend/template-previews/${record.previewBodyFile}`, import.meta.url), 'utf8'))
      assert.deepEqual(exported, preview, template.id)
      const row = rows.find(item => item.code === template.id)
      assert.deepEqual(Object.keys(row).sort(), ['code', 'name', 'subtitle', 'description', 'category', 'tags', 'cover_url', 'default_font_key', 'preview_body', 'is_selectable'].sort())
      assert.deepEqual(row, {
        code: template.id, name: template.name, subtitle: template.subtitle, description: template.description,
        category: template.theme, tags: template.tags, cover_url: template.cover,
        default_font_key: template.font, preview_body: preview, is_selectable: 1,
      })
      const individualRow = JSON.parse(await readFile(new URL(`../docs/backend/template-previews/rows/${template.id}.json`, import.meta.url), 'utf8'))
      assert.deepEqual(individualRow, row)
    }
    preview.accounts[0].holder = 'isolated preview'
    preview.interview.items[0].groomAnswer = 'isolated answer'
    preview.contacts[0].phone = '010-9999-9999'
    assert.deepEqual(getTemplateSampleContent(template), before, 'previews must not share mutable arrays')
    const empty = createEmptyContent(template.id)
    assert.equal(empty.managementTitle, '')
    assert.equal(empty.heroPhoto, null)
    assert.equal(empty.guestbookPhoto, null)
    for (const key of ['gallery', 'parents', 'contacts', 'accounts', 'notices']) assert.deepEqual(empty[key], [], key)
    assert.equal(empty.galleryEnabled, sampleContent.galleryEnabled, 'keep the existing empty-gallery guide setting')
    for (const key of ['parentsEnabled', 'contactsEnabled', 'accountsEnabled', 'noticesEnabled', 'guestbookEnabled']) assert.equal(empty[key], false, key)
    assert.equal(empty.interview.enabled, false)
    assert.equal(empty.rsvp.enabled, false)
    assert.equal(empty.transport.enabled, false)
  }
  assert.deepEqual(sampleContent, sourceBefore)
})

await test('loading stored example photos preserves the public link, publication and guest records', async () => {
  await api.loginDemo()
  const fixture = createCompleteSample({ ownerId: getSnapshot().user.id, invitationId: 'legacy-photo-migration', publicId: 'legacy-photo-public-link' })
  fixture.invitation.content.heroPhoto.url = '/images/wedding-1.jpg'
  fixture.invitation.content.gallery[0].url = '/images/wedding-2.jpg'
  fixture.invitation.published.heroPhoto.url = '/images/wedding-3.jpg'
  fixture.invitation.published.gallery[0].url = '/images/wedding-4.jpg'
  fixture.invitation.content.gallery[1].url = 'https://personal.example/wedding-1.jpg'
  fixture.invitation.published.gallery[1].url = 'data:image/png;base64,personal'
  const before = copy(fixture.invitation)
  const legacy = copy(getSnapshot())
  legacy.invitations.push(fixture.invitation)
  legacy.responses.push(...fixture.responses)
  legacy.guestbook.push(...fixture.guestbook)
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  localStorage.setItem(`firstpage-rsvp-${before.id}`, 'retired-browser-token')
  await api.updateProfile('이미지 이관 확인')
  const restored = current(before.id)
  assert.equal(restored.content.heroPhoto.url, sampleImages.bouquet.url)
  assert.equal(restored.content.gallery[0].url, sampleImages.openArms.url)
  assert.equal(restored.published.heroPhoto.url, sampleImages.weddingWave.url)
  assert.equal(restored.published.gallery[0].url, sampleImages.standingEmbrace.url)
  assert.equal(restored.content.gallery[1].url, before.content.gallery[1].url)
  assert.equal(restored.published.gallery[1].url, before.published.gallery[1].url)
  const { content: _oldContent, published: _oldPublished, ...oldRecord } = before
  const { content: _newContent, published: _newPublished, ...newRecord } = restored
  assert.deepEqual(newRecord, oldRecord)
  assert.deepEqual(getSnapshot().responses.filter(entry => entry.invitationId === before.id), fixture.responses)
  assert.deepEqual(getSnapshot().guestbook.filter(entry => entry.invitationId === before.id), fixture.guestbook)
  assert.equal(localStorage.getItem(`firstpage-rsvp-${before.id}`), null)
  assert.equal(api.getGuestbook(before.id).length, fixture.guestbook.length)
  const publicInvitation = api.getPublicInvitation(before.publicId)
  assert.equal(publicInvitation.publicId, before.publicId)
  assert.equal(publicInvitation.content.heroPhoto.url, restored.published.heroPhoto.url)
  assert.equal(publicInvitation.content.gallery[0].url, restored.published.gallery[0].url)
  const persisted = JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(invitation => invitation.id === before.id)
  assert.deepEqual(persisted, restored, 'both stored snapshots should retain the migrated photos')
})

await test('editor examples appear only for enabled sections and use the same copy as empty fields', () => {
  const source = createEmptyContent('ever-after')
  source.greeting = { enabled: false, title: '', body: '' }
  source.rsvp = { enabled: false, title: '', description: '' }
  source.interview = { enabled: false, title: '', items: [] }
  const hidden = createEditorPreviewContent(source)
  for (const field of ['greeting', 'transport', 'rsvp', 'interview', 'parents', 'contacts', 'accounts', 'notices']) {
    assert.deepEqual(hidden[field], source[field], `${field} must not gain hidden examples`)
  }
  assert.equal(hidden.heroPhoto, null)
  assert.equal(hidden.guestbookPhoto, null)
  assert.deepEqual(hidden.gallery, [], 'text examples must not add sample photos to user drafts')
  source.greeting.enabled = source.transport.enabled = source.rsvp.enabled = source.interview.enabled = true
  source.parentsEnabled = source.contactsEnabled = source.accountsEnabled = source.noticesEnabled = true
  source.guestbookEnabled = true
  const visible = createEditorPreviewContent(source)
  assert.equal(visible.guestbookPhoto, null, 'author previews must not insert the completed sample photo')
  for (const field of ['groomName', 'brideName', 'date', 'time', 'venueName', 'hall', 'address', 'shareTitle', 'shareDescription']) {
    assert.equal(visible[field], editorPlaceholders[field], field)
  }
  assert.deepEqual(visible.greeting, source.greeting)
  assert.deepEqual(visible.transport, source.transport)
  assert.deepEqual(visible.notices, [])
  assert.equal(visible.rsvp.title, editorPlaceholders.rsvpTitle)
  assert.equal(visible.rsvp.description, editorPlaceholders.rsvpDescription)
  assert.deepEqual(visible.interview.items, [], 'an empty interview stays empty in preview')
  assert.deepEqual(visible.accounts, [], 'an empty account list stays empty in preview')
  assert.deepEqual(visible.parents, [], 'an empty parent list stays empty in preview')
  assert.deepEqual(visible.contacts, [], 'the outer contact toggle must not invent a public phone')
  assert.equal(visible.heroPhoto, null)
  assert.deepEqual(visible.gallery, [])
  for (const field of ['parents', 'contacts', 'accounts', 'notices']) assert.deepEqual(source[field], [], `${field} examples stay out of input`)
  assert.deepEqual(source.interview.items, [])
})

await test('editor previews preserve entered phones and never invent optional phone numbers', () => {
  const source = createEmptyContent('ever-after')
  source.parentsEnabled = source.contactsEnabled = true
  source.parents = [
    { id: 'public-parent', side: 'bride', relation: '', name: '', phone: '', public: true },
    { id: 'private-parent', side: 'bride', relation: '', name: '', phone: '', public: false },
  ]
  source.contacts = [
    { id: 'private-contact', side: 'groom', relation: '', name: '', phone: '', public: false },
    { id: 'public-contact', side: 'bride', relation: '', name: '', phone: '', public: true },
  ]
  const before = copy(source)
  const shown = createEditorPreviewContent(source)
  assert.equal(shown.parents[0].phone, '')
  assert.equal(shown.parents[1].phone, '')
  assert.equal(shown.parents[1].name, getParentPlaceholders('bride', 1).name, 'same-side order determines the field example')
  assert.equal(shown.contacts[0].phone, '')
  assert.equal(shown.contacts[1].phone, '')
  assert.deepEqual(shown.parents.map(person => person.public), [true, false])
  assert.deepEqual(shown.contacts.map(person => person.public), [false, true])
  assert.deepEqual(source, before)
  source.parentsEnabled = source.contactsEnabled = false
  const hidden = createEditorPreviewContent(source)
  assert.deepEqual(hidden.parents, source.parents)
  assert.deepEqual(hidden.contacts, source.contacts)
  assert.equal(hidden.parents[0].phone, '', 'turning off an outer toggle also removes its phone example')
})

await test('editor previews preserve authored content and never share mutable state with input', () => {
  const source = createCompleteSample({ ownerId: 'preview-owner', invitationId: 'preview-copy', publicId: 'preview-public' }).invitation.content
  source.templateId = 'with-love'
  source.templateVersion = 1
  source.font = 'lee-seoyun'
  source.accent = templates.find(template => template.id === 'with-love').accent
  source.heroPhoto.url = 'data:image/png;base64,cGVyc29uYWw='
  source.heroPhoto.focalX = 21
  source.heroPhoto.focalY = 71
  source.heroPhoto.zoom = 1.45
  source.gallery[0].url = 'blob:https://firstpage.example/personal-gallery'
  const original = copy(source)
  const preview = createEditorPreviewContent(source)
  assert.deepEqual(preview, source, 'complete authored fields, template, location and photos must be retained')
  preview.greeting.body = 'preview-only change'
  preview.parents[0].name = 'preview-only parent'
  preview.contacts[0].phone = '010-1111-2222'
  preview.accounts[0].holder = 'preview-only holder'
  preview.notices[0].body = 'preview-only notice'
  preview.interview.items[0].groomAnswer = 'preview-only answer'
  preview.heroPhoto.zoom = 2
  preview.gallery[0].focalX = 100
  assert.deepEqual(source, original, 'editing any preview subtree must not alter saved form input')
  assert.deepEqual(createEditorPreviewContent(source), original, 'a later preview must be isolated from earlier renders')
})

await test('preview examples never fill draft input or satisfy publication requirements', async () => {
  await api.loginDemo('예시 미리보기 검수')
  const invitation = await api.createInvitation('our-moment')
  const source = createEmptyContent('our-moment')
  source.greeting = { enabled: true, title: '', body: '' }
  source.transport.enabled = source.interview.enabled = source.rsvp.enabled = true
  source.interview.title = ''
  source.rsvp.title = source.rsvp.description = ''
  source.parentsEnabled = source.accountsEnabled = source.noticesEnabled = true
  const before = copy(source)
  const requiredBefore = validateContent(source, true)
  const preview = createEditorPreviewContent(source)
  assert(preview.groomName && !preview.greeting.body && !preview.notices.length)
  assert.deepEqual(validateContent(source, true), requiredBefore)
  for (const field of ['groomName', 'brideName', 'date', 'time', 'rsvpTitle', 'rsvpDescription']) {
    assert(requiredBefore.some(issue => issue.field === field), `required input ${field} must still be missing`)
  }
  const saved = await api.saveInvitation(invitation.id, source, invitation.version)
  const stored = JSON.parse(localStorage.getItem('firstpage-demo-v1')).invitations.find(item => item.id === invitation.id)
  assert.deepEqual(stored, saved)
  assert.deepEqual(stored.content, source)
  assert.equal(stored.content.groomName, '')
  assert.equal(source.greeting.body, '', 'preview examples must not fill the author input when saving a draft')
  assert.deepEqual(stored.content.parents, [])
  assert.deepEqual(stored.content.accounts, [])
  assert.deepEqual(stored.content.notices, [])
  assert.deepEqual(stored.content.interview.items, [])
  assert.equal(stored.content.heroPhoto, null)
  assert.deepEqual(stored.content.gallery, [])
  await assert.rejects(api.publishInvitation(invitation.id, source, saved.version), /이름|날짜/)
  assert.equal(current(invitation.id).status, 'DRAFT')
  assert.equal(api.getPublicInvitation(invitation.publicId), undefined)
  assert.deepEqual(source, before)
})

await test('photo crop normalization keeps authored focus and contains invalid or excessive values', () => {
  const legacy = Object.freeze({ focalX: 17.25, focalY: 81.5, zoom: 1.65 })
  assert.deepEqual(normalizePhotoCrop(legacy), legacy)
  assert.deepEqual(normalizePhotoCrop({ focalX: -500, focalY: 500, zoom: 100 }), { focalX: 0, focalY: 100, zoom: MAX_PHOTO_ZOOM })
  assert.deepEqual(normalizePhotoCrop({ focalX: NaN, focalY: Infinity, zoom: -Infinity }), { focalX: 50, focalY: 50, zoom: 1 })
  assert.deepEqual(normalizePhotoCrop({ focalX: 50, focalY: 50, zoom: .1 }), { focalX: 50, focalY: 50, zoom: MIN_PHOTO_ZOOM })
  assert.deepEqual(legacy, { focalX: 17.25, focalY: 81.5, zoom: 1.65 })
})

await test('photo crop rectangles cover portrait, landscape and square frames without distortion or empty edges', () => {
  const images = [{ width: 1600, height: 900 }, { width: 900, height: 1600 }, { width: 1200, height: 1200 }]
  const frames = [{ width: 320, height: 400 }, { width: 350, height: 210 }, { width: 240, height: 240 }]
  const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`)
  for (const image of images) for (const frame of frames) for (const zoom of [1, 1.6, MAX_PHOTO_ZOOM]) {
    for (const [focalX, focalY] of [[0, 0], [100, 100], [13, 76], [50, 50]]) {
      const rect = photoCropGeometry(image, frame, { focalX, focalY, zoom })
      assert(Object.values(rect).every(Number.isFinite))
      assert(rect.x <= 1e-7 && rect.y <= 1e-7)
      assert(rect.x + rect.width >= frame.width - 1e-7)
      assert(rect.y + rect.height >= frame.height - 1e-7)
      near(rect.width / rect.height, image.width / image.height)
      if (zoom === 1) assert(Math.abs(rect.width - frame.width) < 1e-7 || Math.abs(rect.height - frame.height) < 1e-7)
      if (focalX === 0) near(rect.x, 0)
      if (focalX === 100) near(rect.x + rect.width, frame.width)
      if (focalY === 0) near(rect.y, 0)
      if (focalY === 100) near(rect.y + rect.height, frame.height)
    }
  }
  assert.deepEqual(photoCropGeometry({ width: 1600, height: 900 }, { width: 320, height: 180 }, { focalX: 50, focalY: 50, zoom: 2 }), { width: 640, height: 360, x: -160, y: -90 })
})

await test('photo dragging moves both axes after zoom and clamps at the exact frame edges', () => {
  const image = Object.freeze({ width: 1200, height: 1200 })
  const frame = Object.freeze({ width: 300, height: 300 })
  const start = Object.freeze({ focalX: 50, focalY: 50, zoom: 2 })
  const moved = panPhotoCrop(start, image, frame, 60, -30)
  assert.deepEqual(moved, { focalX: 30, focalY: 60, zoom: 2 })
  assert.deepEqual(photoCropGeometry(image, frame, moved), { width: 600, height: 600, x: -90, y: -180 })
  assert.deepEqual(panPhotoCrop(moved, image, frame, -60, 30), start)
  assert.deepEqual(panPhotoCrop(start, image, frame, 1e9, -1e9), { focalX: 0, focalY: 100, zoom: 2 })
  assert.deepEqual(panPhotoCrop(start, image, frame, -1e9, 1e9), { focalX: 100, focalY: 0, zoom: 2 })
  const fitted = Object.freeze({ focalX: 23, focalY: 81, zoom: 1 })
  assert.deepEqual(panPhotoCrop(fitted, image, frame, 100, -100), fitted, 'a fully fitted axis cannot pan or divide by zero')
  const wide = panPhotoCrop(fitted, { width: 1600, height: 900 }, frame, 100, -100)
  assert.equal(wide.focalY, fitted.focalY, 'only the overflowing landscape axis can move at 1x')
  assert(Object.values(wide).every(Number.isFinite))
  assert.deepEqual(start, { focalX: 50, focalY: 50, zoom: 2 })
})

await test('photo zoom anchors its image point and stays covered when zooming out at an edge', () => {
  const image = { width: 1400, height: 1000 }
  const frame = { width: 280, height: 200 }
  const start = Object.freeze({ focalX: 41, focalY: 63, zoom: 1.4 })
  const point = { x: 90, y: 130 }
  const before = photoCropGeometry(image, frame, start)
  const zoomed = zoomPhotoCrop(start, image, frame, 2.2, point)
  const after = photoCropGeometry(image, frame, zoomed)
  assert(Math.abs((point.x - before.x) / before.width - (point.x - after.x) / after.width) < 1e-7)
  assert(Math.abs((point.y - before.y) / before.height - (point.y - after.y) / after.height) < 1e-7)
  const unchangedZoom = zoomPhotoCrop(start, image, frame, start.zoom)
  assert(Math.abs(unchangedZoom.focalX - start.focalX) < 1e-7)
  assert(Math.abs(unchangedZoom.focalY - start.focalY) < 1e-7)
  assert.equal(unchangedZoom.zoom, start.zoom)
  const edge = zoomPhotoCrop({ focalX: 100, focalY: 0, zoom: 3 }, image, frame, -20, { x: 0, y: 200 })
  assert.equal(edge.zoom, MIN_PHOTO_ZOOM)
  const covered = photoCropGeometry(image, frame, edge)
  assert(covered.x <= 0 && covered.y <= 0)
  assert(covered.x + covered.width >= frame.width && covered.y + covered.height >= frame.height)
  assert(Object.values(edge).every(Number.isFinite))
  assert.deepEqual(start, { focalX: 41, focalY: 63, zoom: 1.4 })
})

await test('photo CSS produces the gesture rectangle and clips enlarged pixels to the unscaled frame', () => {
  const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`)
  for (const [image, frame] of [
    [{ width: 1600, height: 900 }, { width: 320, height: 400 }],
    [{ width: 900, height: 1600 }, { width: 350, height: 210 }],
    [{ width: 1200, height: 1200 }, { width: 240, height: 240 }],
  ]) for (const crop of [{ focalX: 0, focalY: 100, zoom: 3 }, { focalX: 100, focalY: 0, zoom: 1.8 }, { focalX: 17, focalY: 71, zoom: 1.45 }, { focalX: 50, focalY: 50, zoom: 1 }]) {
    const style = photoCropStyle(crop)
    assert.equal(style.objectFit, 'cover')
    assert.equal(style.objectPosition, style.transformOrigin)
    const [xPercent, yPercent] = style.objectPosition.match(/[\d.]+/g).map(Number)
    const zoom = Number(style.transform.match(/[\d.]+/)[0])
    const [top, right, bottom, left] = style.clipPath.match(/[\d.]+/g).map(value => Number(value) / 100)
    const origin = { x: frame.width * xPercent / 100, y: frame.height * yPercent / 100 }
    // Apply CSS scale around transform-origin to the four clip edges.
    near(origin.x + (frame.width * left - origin.x) * zoom, 0)
    near(origin.y + (frame.height * top - origin.y) * zoom, 0)
    near(origin.x + (frame.width * (1 - right) - origin.x) * zoom, frame.width)
    near(origin.y + (frame.height * (1 - bottom) - origin.y) * zoom, frame.height)
    const fitted = photoCropGeometry(image, frame, { ...crop, zoom: 1 })
    const gesture = photoCropGeometry(image, frame, crop)
    near(origin.x + (fitted.x - origin.x) * zoom, gesture.x)
    near(origin.y + (fitted.y - origin.y) * zoom, gesture.y)
    near(fitted.width * zoom, gesture.width)
    near(fitted.height * zoom, gesture.height)
  }
})

await test('saving and publishing a crop retain original photo identity, URL and authored focal values', async () => {
  await api.loginDemo('사진 영역 검수')
  const invitation = await api.createInvitation('our-moment')
  const content = copy(sampleContent)
  content.heroPhoto = { ...content.heroPhoto, id: 'cropped-original', url: 'data:image/png;base64,Y3JvcA==', focalX: 12.75, focalY: 82.5, zoom: 2.4 }
  content.gallery = [
    { ...content.gallery[0], id: 'cropped-blob', url: 'blob:https://firstpage.example/personal-photo', focalX: 100, focalY: 0, zoom: 1.8 },
    { ...content.gallery[1], id: 'cropped-external', url: 'https://images.example/our-original.jpg', focalX: 23, focalY: 71, zoom: 1.25 },
  ]
  const original = copy(content)
  const normalized = normalizeInvitationContent(content)
  assert.deepEqual(normalized.heroPhoto, original.heroPhoto)
  assert.deepEqual(normalized.gallery, original.gallery)
  const saved = await api.saveInvitation(invitation.id, content, invitation.version)
  assert.deepEqual(saved.content.heroPhoto, original.heroPhoto)
  assert.deepEqual(saved.content.gallery, original.gallery)
  const published = await api.publishInvitation(saved.id, saved.content, saved.version)
  const publicContent = api.getPublicInvitation(published.publicId).content
  assert.deepEqual(publicContent.heroPhoto, original.heroPhoto)
  assert.deepEqual(publicContent.gallery, original.gallery)
  assert.deepEqual(content, original)
})

await test('a missing guestbook photo can be saved in drafts but publication requires one and unfinished photos block saves', async () => {
  await api.loginDemo()
  const invitation = await api.createInvitation('our-moment')
  const content = { ...copy(sampleContent), guestbookPhoto: null }
  const before = await api.saveInvitation(invitation.id, content, invitation.version)
  assert.equal(before.status, 'DRAFT')
  await assert.rejects(api.publishInvitation(invitation.id, content, before.version), /방명록.*사진.*한 장/)
  assert.deepEqual(current(invitation.id), before)
  for (const status of ['processing', 'error']) {
    const pending = { ...copy(sampleContent), guestbookPhoto: { ...sampleContent.guestbookPhoto, status } }
    const issues = validateContent(pending, true)
    assert(issues.some(issue => issue.section === 'guestbook' && issue.field === 'guestbookPhoto'), status)
    await assert.rejects(api.saveInvitation(invitation.id, pending, before.version), /방명록 사진/)
    await assert.rejects(api.publishInvitation(invitation.id, pending, before.version), /방명록 사진/)
    assert.deepEqual(current(invitation.id), before)
  }
  const hidden = { ...content, guestbookEnabled: false }
  const saved = await api.saveInvitation(invitation.id, hidden, before.version)
  assert.equal(saved.content.guestbookPhoto, null)
  const published = await api.publishInvitation(saved.id, saved.content, saved.version)
  assert.equal(api.getPublicInvitation(published.publicId).content.guestbookPhoto, null)
})

await test('guestbook photo crop survives saves and design changes while publication stays an explicit snapshot', async () => {
  await api.loginDemo()
  const invitation = await api.createInvitation('our-moment')
  const content = copy(sampleContent)
  content.guestbookPhoto = { ...content.guestbookPhoto, id: 'guestbook-upload', name: '두 사람.png', url: 'data:image/png;base64,Z3Vlc3Rib29r', focalX: 17.5, focalY: 82, zoom: 2.25 }
  const original = copy(content)
  const saved = await api.saveInvitation(invitation.id, content, invitation.version)
  assert.deepEqual(saved.content.guestbookPhoto, original.guestbookPhoto)
  const published = await api.publishInvitation(saved.id, saved.content, saved.version)
  assert.deepEqual(api.getPublicInvitation(published.publicId).content.guestbookPhoto, original.guestbookPhoto)
  const editing = copy(published.content)
  const nextTemplate = templates.find(template => template.id === 'quiet-vow')
  Object.assign(editing, { templateId: nextTemplate.id, templateVersion: nextTemplate.version, accent: nextTemplate.accent })
  editing.guestbookPhoto.url = 'https://photos.example/updated-guestbook.jpg'
  editing.guestbookPhoto.focalX = 72
  await assert.rejects(api.saveInvitation(published.id, editing, published.version), /변경사항 적용/)
  assert.deepEqual(api.getPublicInvitation(published.publicId).content.guestbookPhoto, original.guestbookPhoto, 'editing and a rejected draft save must not change the public photo')
  const applied = await api.publishInvitation(published.id, editing, published.version)
  assert.deepEqual(api.getPublicInvitation(applied.publicId).content.guestbookPhoto, editing.guestbookPhoto)
  const hidden = { ...copy(applied.content), guestbookEnabled: false }
  assert.equal(sanitizePublicContent(hidden).guestbookPhoto, null)
  assert.deepEqual(hidden.guestbookPhoto, editing.guestbookPhoto, 'hiding the public photo must preserve the author copy')
  const hiddenPublication = await api.publishInvitation(applied.id, hidden, applied.version)
  assert.deepEqual(hiddenPublication.content.guestbookPhoto, editing.guestbookPhoto)
  assert.equal(api.getPublicInvitation(hiddenPublication.publicId).content.guestbookPhoto, null)
  assert.deepEqual(content, original)
})

await test('legacy invitations without a guestbook photo remain readable and preserve their messages and photos', async () => {
  await api.loginDemo()
  const fixture = createCompleteSample({ ownerId: getSnapshot().user.id, invitationId: 'guestbook-photo-legacy', publicId: 'guestbook-photo-legacy-public' })
  delete fixture.invitation.content.guestbookPhoto
  delete fixture.invitation.published.guestbookPhoto
  const original = copy(fixture)
  assert.equal(normalizeInvitationContent(fixture.invitation.content).guestbookPhoto, null)
  assert.deepEqual(fixture, original, 'migration must not mutate the input')
  const legacy = copy(getSnapshot())
  legacy.invitations.push(fixture.invitation)
  legacy.responses.push(...fixture.responses)
  legacy.guestbook.push(...fixture.guestbook)
  localStorage.setItem('firstpage-demo-v1', JSON.stringify(legacy))
  await api.updateProfile('방명록 사진 이관 확인')
  const restored = current(fixture.invitation.id)
  assert.equal(restored.content.guestbookPhoto, null)
  assert.equal(restored.published.guestbookPhoto, null)
  assert.deepEqual(restored, { ...original.invitation, content: { ...original.invitation.content, guestbookPhoto: null }, published: { ...original.invitation.published, guestbookPhoto: null } })
  assert.equal(api.getPublicInvitation(restored.publicId).content.guestbookPhoto, null)
  assert.equal(api.getGuestbook(restored.id).length, fixture.guestbook.length)
  assert.deepEqual(getSnapshot().guestbook.filter(entry => entry.invitationId === restored.id), original.guestbook)
  assert.deepEqual(getSnapshot().responses.filter(entry => entry.invitationId === restored.id), original.responses)
})

test('photo viewer fits the entire original image and bounds panning on each axis', () => {
  const frame = { width: 400, height: 600 }
  const wide = { width: 1200, height: 600 }
  assert.deepEqual(fitViewerPhoto(wide, frame), { width: 400, height: 200 })
  assert.deepEqual(fitViewerPhoto({ width: 600, height: 1200 }, frame), { width: 300, height: 600 })
  assert.deepEqual(clampPhotoView({ scale: 3, x: 900, y: 900 }, wide, frame), { scale: 3, x: 400, y: 0 })
  assert.deepEqual(clampPhotoView({ scale: 1, x: 900, y: -900 }, wide, frame), { scale: 1, x: 0, y: -0 })
  assert.deepEqual(fitViewerPhoto({ width: 0, height: 0 }, frame), { width: 0, height: 0 })
})

test('photo viewer zoom keeps the pointed image location fixed and resets within bounds', () => {
  const image = { width: 1200, height: 600 }, frame = { width: 400, height: 600 }
  const start = { scale: 1, x: 0, y: 0 }, point = { x: 100, y: 0 }
  const next = zoomPhotoView(start, 2, point, image, frame)
  assert.equal((point.x - next.x) / next.scale, point.x)
  assert.equal(next.scale, 2)
  const reset = zoomPhotoView(next, 1, point, image, frame)
  assert.equal(reset.scale, 1)
  assert.equal(Math.abs(reset.x), 0)
  assert.equal(Math.abs(reset.y), 0)
  assert.equal(zoomPhotoView(start, 100, point, image, frame).scale, 4)
  assert.equal(zoomPhotoView(start, .1, point, image, frame).scale, 1)
})

test('gallery accepts six photos separately from hero and guestbook, rejects seven without truncation', () => {
  const content = copy(sampleContent)
  content.gallery = Array.from({ length: 6 }, (_, index) => ({ ...sampleContent.gallery[0], id: `limit-${index}` }))
  content.heroPhoto = { ...content.gallery[0], id: 'limit-hero' }
  content.guestbookPhoto = { ...content.gallery[0], id: 'limit-guestbook' }
  for (const publish of [false, true]) assert.equal(validateContent(content, publish).some(issue => issue.field === 'gallery'), false)
  assert.equal(remainingGallerySlots(5), 1)
  assert.equal(remainingGallerySlots(6), 0)
  assert.equal(remainingGallerySlots(7), 0)
  content.gallery.push({ ...content.gallery[0], id: 'limit-7' })
  for (const publish of [false, true]) assert.ok(validateContent(content, publish).some(issue => issue.field === 'gallery' && issue.message.includes('6장')))
  assert.equal(normalizeInvitationContent(content).gallery.length, 7, 'existing data must not be silently deleted')
})

test('gallery release returns a small slow drag and advances a deliberate drag or quick flick', () => {
  const positions = [0, 400, 800, 1200]
  assert.equal(galleryReleaseIndex(positions, 0, 0, 30, 0), 0)
  assert.equal(galleryReleaseIndex(positions, 0, 0, 100, 0), 1)
  assert.equal(galleryReleaseIndex(positions, 0, 0, 30, .8), 1)
  assert.equal(galleryReleaseIndex(positions, 2, 800, 770, -.8), 1)
})

test('gallery release settles where a long drag reached and respects a reversed flick', () => {
  const positions = [0, 400, 800, 1200]
  assert.equal(galleryReleaseIndex(positions, 0, 0, 810, 0), 2)
  assert.equal(galleryReleaseIndex(positions, 3, 1200, 390, 0), 1)
  assert.equal(galleryReleaseIndex(positions, 0, 0, 220, -1), 0)
  assert.equal(galleryReleaseIndex(positions, 1, 400, 180, 1), 1)
})

test('gallery release stays within its photos and can resume an interrupted transition', () => {
  assert.equal(galleryReleaseIndex([], 0, 0, 0, 1), 0)
  assert.equal(galleryReleaseIndex([0], 0, 0, 0, -1), 0)
  assert.equal(galleryReleaseIndex([0, 400, 800], 0, 0, 0, -2), 0)
  assert.equal(galleryReleaseIndex([0, 400, 800], 2, 800, 800, 2), 2)
  assert.equal(galleryReleaseIndex([0, 400, 800], 1, 260, 150, -.5), 0)
})

await test('server identity clears even when browser studio storage is blocked', () => {
  setVerifiedUser({ id: 'verified-before-storage-failure', name: '회원', provider: 'kakao' })
  const invitationCount = getSnapshot().invitations.length
  const originalGet = localStorage.getItem
  const originalSet = localStorage.setItem
  try {
    localStorage.getItem = () => { throw new Error('Storage blocked') }
    localStorage.setItem = () => { throw new Error('Storage blocked') }
    assert.doesNotThrow(() => setVerifiedUser(null))
    assert.equal(getSnapshot().user, null)
    assert.equal(getSnapshot().invitations.length, invitationCount)
  } finally {
    localStorage.getItem = originalGet
    localStorage.setItem = originalSet
    setVerifiedUser(null)
  }
})

await test('temporary font review preserves snapshots and backs up choices without repeating', async () => {
  const { invitation } = createCompleteSample({ ownerId: 'review-owner', invitationId: 'font-review', publicId: 'font-review-public', template: templates.find(t => t.id === 'paper-cover') })
  invitation.content.font = 'sans'
  invitation.published.font = 'serif'
  invitation.content.managementTitle = '작성 중에만 바꾼 제목'
  const before = structuredClone(invitation)
  const data = { invitations: [invitation] }
  assert.equal(applyFontReview(data), true)
  assert.deepEqual(data.fontReviewV2[invitation.id], { draft: 'sans', published: 'serif' })
  const expected = structuredClone(before)
  expected.content.font = 'cafe24-oneprettynight'
  expected.published.font = 'cafe24-oneprettynight'
  assert.deepEqual(invitation, expected)
  invitation.content.font = 'gowun-batang'
  assert.equal(applyFontReview(data), false)
  assert.equal(invitation.content.font, 'gowun-batang')
  assert.equal(invitation.published.font, 'cafe24-oneprettynight')
  const heart = copy(invitation)
  heart.id = 'heart-font-review'
  heart.content.templateId = 'heart-note'
  heart.content.font = 'lee-seoyun'
  heart.published.templateId = 'heart-note'
  heart.published.font = 'serif'
  const heartBefore = copy(heart)
  assert.equal(applyFontReview({ invitations: [heart] }), false)
  assert.deepEqual(heart, heartBefore, 'the older Cafe24 review must preserve Heart Note defaults and user choices')
})

await test('Heart Note keeps the existing schema and the new photo review batch fills all six specimens once', async () => {
  const template = templates.find(item => item.id === 'heart-note')
  assert.equal(template.active, true)
  assert.equal(template.font, 'lee-seoyun')
  const empty = createEmptyContent(template.id)
  assert.deepEqual(Object.keys(empty).sort(), Object.keys(sampleContent).sort())
  assert.equal(empty.heroPhoto, null)
  assert.deepEqual(empty.gallery, [])
  assert.equal(empty.guestbookPhoto, null)
  const sample = createCompleteSample({ ownerId:'heart-owner', invitationId:'heart-review', publicId:'heart-public', template }).invitation
  assert.deepEqual(validateContent(sample.content, true), [])
  assert.deepEqual(Object.keys(sample.content).sort(), Object.keys(sampleContent).sort())
  for (const photo of [sample.content.heroPhoto, ...sample.content.gallery, sample.content.guestbookPhoto]) assert(photo.url.includes('/color-transparent-v1/'))
  setVerifiedUser({ id:'heart-review-owner', name:'검수 회원', provider:'kakao' })
  const previousIds = api.ensurePublishedTemplateExamples({
    id: 'paper-photo-v1', photosByTemplate: { ...photoExampleBatch.photosByTemplate, 'heart-note': null },
  })
  const older = copy(previousIds.map(current))
  const ids = api.ensurePublishedTemplateExamples(photoExampleBatch)
  assert.equal(ids.length, 6)
  assert(ids.every(id => !previousIds.includes(id)))
  assert.deepEqual(previousIds.map(current), older)
  const specimens = ids.map(current)
  assert.equal(new Set(specimens.map(item => item.content.heroPhoto.url)).size, 6)
  for (const invitation of specimens) {
    assert.equal(invitation.status, 'PUBLISHED')
    assert.deepEqual(invitation.content, invitation.published)
    assert.deepEqual(validateContent(invitation.content, true), [])
    assert.match(invitation.content.managementTitle, /^\[새 사진 견본\]/)
    const { heroPhoto, gallery, guestbookPhoto, parents, contacts, accounts, notices, interview } = invitation.content
    const images = [heroPhoto, ...gallery, guestbookPhoto]
    assert.equal(new Set(images.map(photo => photo.url)).size, 8)
    assert(images.every(photo => photo.url.startsWith('/images/complete-examples/v1/')))
    assert.equal(parents.length, 4)
    assert.equal(contacts.length, 2)
    assert.equal(accounts.length, 6)
    assert(accounts.every(account => account.bank === '카카오뱅크'))
    assert.equal(notices.length, 3)
    assert.equal(interview.items.length, 3)
    assert.equal(api.getGuestbook(invitation.id).length, 3)
    assert.equal(getSnapshot().responses.filter(entry => entry.invitationId === invitation.id).length, 3)
  }
  const heart = specimens.find(item => item.content.templateId === 'heart-note')
  assert.match(heart.content.heroPhoto.url, /studio-photobooth\.jpg$/)
  const previous = copy(getSnapshot())
  assert.deepEqual(api.ensurePublishedTemplateExamples(photoExampleBatch), ids)
  assert.deepEqual(getSnapshot(), previous)
  await api.closeInvitation(heart.id)
  const closed = copy(getSnapshot())
  api.ensurePublishedTemplateExamples(photoExampleBatch)
  assert.deepEqual(getSnapshot(), closed)
  setVerifiedUser(null)
})
