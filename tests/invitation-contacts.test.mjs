import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-invitation-contacts-'))
const server = await createServer({
  configFile: false,
  envDir: false,
  cacheDir,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
after(async () => {
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
})
const { contactPhoneHref, getInvitationContactGroups } = await server.ssrLoadModule('/src/features/invitation/invitation-contacts.ts')
const { InvitationContacts } = await server.ssrLoadModule('/src/features/invitation/InvitationContacts.tsx')
const { templates, sampleContent } = await server.ssrLoadModule('/src/features/templates/catalog.ts')
const { getTemplatePresentation } = await server.ssrLoadModule('/src/features/invitation/template-themes.ts')
const { sanitizePublicContent } = await server.ssrLoadModule('/src/features/invitations/validation.ts')
const { normalizeInvitationContent } = await server.ssrLoadModule('/src/features/invitations/normalization.ts')
const base = () => ({ ...structuredClone(sampleContent), contactsEnabled: true, parentsEnabled: true, contacts: [], parents: [] })
const person = (patch = {}) => ({ id: 'person', side: 'groom', relation: '신랑', name: '김지훈', phone: '010-1234-5678', public: true, ...patch })

test('every current and legacy template ends its content with exactly one contacts section', () => {
  assert.equal(templates.length, 15)
  assert.equal(templates.filter(template => template.active).length, 6)
  for (const template of templates) {
    const { sections } = getTemplatePresentation(template.id)
    assert.equal(sections.filter(section => section === 'contacts').length, 1, template.id)
    assert.equal(sections.at(-1), 'contacts', template.id)
  }
})

test('telephone links accept ordinary and international formatting without accepting malformed or injected values', () => {
  for (const [input, expected] of [
    ['010-1234-5678', 'tel:01012345678'],
    [' 010 1234 5678 ', 'tel:01012345678'],
    ['02-123-4567', 'tel:021234567'],
    ['+82 (10) 1234-5678', 'tel:+821012345678'],
    ['+14155552671', 'tel:+14155552671'],
  ]) assert.equal(contactPhoneHref(input), expected, input)
  for (const input of ['', '   ', '123456', '1234567890123456', '+', '++821012345678', '010+12345678', '010-ABCD-5678', 'tel:01012345678', 'javascript:alert(1)', '01012345678?x=1', '0101234\n5678', '0101234"5678']) {
    assert.equal(contactPhoneHref(input), null, input)
  }
})

test('enabled couple and parent contacts keep side, order and distinct identities even when their source IDs match', () => {
  const content = base()
  content.contacts = [person(), person({ id: 'bride', side: 'bride', name: '이서연', relation: '신부', phone: '010-2222-3333' })]
  content.parents = [person({ relation: '아버지', name: '김영수', phone: ' 010-4444-5555 ' })]
  const before = structuredClone(content)
  const groups = getInvitationContactGroups(content)
  assert.deepEqual(groups, [
    { side: 'groom', people: [
      { id: 'couple:person', relation: '신랑', name: '김지훈', phone: '010-1234-5678', href: 'tel:01012345678' },
      { id: 'parent:person', relation: '아버지', name: '김영수', phone: '010-4444-5555', href: 'tel:01044445555' },
    ] },
    { side: 'bride', people: [{ id: 'couple:bride', relation: '신부', name: '이서연', phone: '010-2222-3333', href: 'tel:01022223333' }] },
  ])
  assert.deepEqual(content, before)
})

test('section toggles independently hide couple or parent phone contacts and never produce empty groups', () => {
  const content = base()
  content.contacts = [person()]
  content.parents = [person({ id: 'parent', relation: '어머니', name: '박미정' })]
  content.contactsEnabled = false
  assert.deepEqual(getInvitationContactGroups(content).flatMap(group => group.people.map(entry => entry.id)), ['parent:parent'])
  content.contactsEnabled = true
  content.parentsEnabled = false
  assert.deepEqual(getInvitationContactGroups(content).flatMap(group => group.people.map(entry => entry.id)), ['couple:person'])
  content.contactsEnabled = false
  assert.deepEqual(getInvitationContactGroups(content), [])
})

test('private, malformed and unnamed parent phone contacts never reach renderable groups', () => {
  const content = base()
  content.contacts = [person({ id: 'private', public: false }), person({ id: 'invalid', phone: 'not-a-phone' }), person({ id: 'blank', phone: '' })]
  content.parents = [person({ id: 'private-parent', public: false }), person({ id: 'unnamed-parent', name: '  ' })]
  assert.deepEqual(getInvitationContactGroups(content), [])
})

test('couple contacts fall back to current couple names and role labels without inventing parent names', () => {
  const content = base()
  content.groomName = '현재 신랑'
  content.brideName = '현재 신부'
  content.contacts = [person({ name: ' ', relation: '' }), person({ id: 'bride', side: 'bride', name: '', relation: '' })]
  content.parents = [person({ id: 'unnamed-parent', name: '' })]
  assert.deepEqual(getInvitationContactGroups(content).map(group => group.people.map(entry => [entry.name, entry.relation])), [
    [['현재 신랑', '신랑']], [['현재 신부', '신부']],
  ])
})

test('public sanitization and contact rendering agree while preserving private parent names and source content', () => {
  const content = base()
  content.greeting.enabled = false
  content.contacts = [person(), person({ id: 'private-couple', side: 'bride', public: false, name: '비공개 신부', phone: '010-9999-8888' })]
  content.parents = [person({ id: 'private-parent', relation: '아버지', name: '비공개 번호 혼주', phone: '010-7777-6666', public: false }), person({ id: 'public-parent', side: 'bride', relation: '어머니', name: '공개 혼주' })]
  const before = structuredClone(content)
  const sanitized = sanitizePublicContent(content)
  assert.deepEqual(getInvitationContactGroups(sanitized), getInvitationContactGroups(content))
  assert.equal(sanitized.parents[0].name, '비공개 번호 혼주')
  assert.equal(sanitized.parents[0].phone, '')
  assert.equal(sanitized.parentsEnabled, true)
  assert.equal(sanitized.greeting.enabled, false)
  const groups = getInvitationContactGroups(sanitized)
  assert.deepEqual(groups.flatMap(group => group.people.map(entry => [entry.name, entry.href])), [
    ['김지훈', 'tel:01012345678'], ['공개 혼주', 'tel:01012345678'],
  ])
  const markup = renderToStaticMarkup(createElement(InvitationContacts, { groups }))
  assert.match(markup, /신랑 측 연락처/)
  assert.match(markup, /신부 측 연락처/)
  assert.doesNotMatch(markup, /01099998888|01077776666|비공개 신부|비공개 번호 혼주/)
  assert.deepEqual(content, before)
})

test('legacy deceased flags remain private after normalization and cannot reintroduce a telephone action', () => {
  const content = base()
  content.parents = [person({ id: 'legacy-parent', relation: '아버지', name: '기존 혼주', deceased: true })]
  const normalized = normalizeInvitationContent(content)
  assert.equal(normalized.parents[0].name, '기존 혼주')
  assert.equal(normalized.parents[0].public, false)
  assert.equal('deceased' in normalized.parents[0], false)
  assert.deepEqual(getInvitationContactGroups(normalized), [])
})

test('contact accordions initially collapse both family groups behind accessible expandable controls', () => {
  const content = base()
  content.contacts = [person(), person({ id: 'bride', side: 'bride', relation: '신부', name: '이서연', phone: '010-2222-3333' })]
  const markup = renderToStaticMarkup(createElement(InvitationContacts, { groups: getInvitationContactGroups(content) }))
  assert.match(markup, /<h2>연락하기<\/h2>/)
  assert.match(markup, /신랑 측 연락처/)
  assert.match(markup, /신부 측 연락처/)
  assert.equal((markup.match(/aria-expanded="false"/g) || []).length, 2)
  assert.equal((markup.match(/href="tel:/g) || []).length, 0, 'collapsed contact panels must not expose telephone actions before opening')
})
