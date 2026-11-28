import { createEmptyContent } from '@/features/templates/catalog'
import { fontOptions, retiredReviewFontIds } from '@/features/templates/fonts'
import { normalizeSamplePhoto } from '@/features/templates/sample-images'
import type { InvitationDraftUpdate, DraftPhoto } from './draft-api'
import { INTERVIEW_TITLE } from './interview'
import { normalizePhotoCrop } from './photo-crop'
import type { Contact, InvitationContent, Photo, Side } from './types'

type BodyFields = Record<string, unknown>
const fields = (value: unknown): BodyFields => value && typeof value === 'object' && !Array.isArray(value) ? value as BodyFields : {}
const text = (value: unknown): string => typeof value === 'string' ? value : ''
const number = (value: unknown): number | null => typeof value === 'number' && Number.isFinite(value) ? value : null
const list = (value: unknown): unknown[] => Array.isArray(value) ? value : []
const items = (section: unknown): BodyFields[] => list(fields(section).items).map(fields)
const hasText = (value: string) => value.trim().length > 0

function imageUrl(value: unknown) {
  const url = text(value)
  return /^(?:https?:\/\/|\/(?![\\/]))/i.test(url) ? url : ''
}

export function decodeInvitationPhoto(value: unknown, fallbackId: string, allowStorageKey = false): Photo | null {
  const photo = fields(value)
  const url = imageUrl(photo.url)
  const storageKey = allowStorageKey ? text(photo.storageKey) : ''
  if (!url && !storageKey) return null
  return normalizeSamplePhoto({
    id: text(photo.id) || fallbackId,
    url, ...(storageKey ? { storageKey } : {}),
    name: text(photo.name) || '청첩장',
    status: 'ready',
    ...normalizePhotoCrop({ focalX: number(photo.focalX) ?? 50, focalY: number(photo.focalY) ?? 50, zoom: number(photo.zoom) ?? 1 }),
  })
}

function readSide(value: unknown): Side | null {
  return value === 'bride' || value === 'groom' ? value : null
}

function readContacts(source: unknown, kind: 'parent' | 'contact'): Contact[] {
  const section = fields(source)
  return items(section).flatMap((item, index) => {
    const side = readSide(item.side)
    if (!side) return []
    const phone = text(item.phone)
    return [{
      id: text(item.id) || `${kind}-${index + 1}`,
      side, relation: text(item.relation), name: text(item.name), phone,
      public: section.enabled !== false && item.public !== false && item.deceased !== true && hasText(phone),
    }]
  })
}

export function decodeInvitationBody(
  value: unknown,
  templateCode: string,
  { managementTitle = '', source = 'draft' }: { managementTitle?: string; source?: 'draft' | 'public' | 'sample' } = {},
): InvitationContent {
  const defaults = createEmptyContent(templateCode)
  const body = fields(value)
  const basic = fields(body.basic)
  const venue = fields(body.venue)
  const greeting = fields(body.greeting)
  const transport = fields(body.transport)
  const rsvp = fields(body.rsvp)
  const guestbook = fields(body.guestbook)
  const share = fields(body.share)
  const allowStorageKey = source === 'draft'
  const lat = number(venue.lat)
  const lng = number(venue.lng)
  const greetingTitle = text(greeting.title)
  const greetingBody = text(greeting.body)
  const transit = text(transport.transit)
  const parking = text(transport.parking)
  const shuttle = text(transport.shuttle)
  const gallery = list(fields(body.gallery).photos).flatMap((item, index) => {
    const photo = decodeInvitationPhoto(item, `gallery-${index + 1}`, allowStorageKey)
    return photo ? [photo] : []
  })
  const parents = readContacts(body.parents, 'parent')
  const contacts = readContacts(body.contacts, 'contact')
  const accounts = items(body.accounts).flatMap((item, index) => {
    const side = readSide(item.side)
    return side ? [{
      id: text(item.id) || `account-${index + 1}`, side,
      relation: text(item.relation), bank: text(item.bank), number: text(item.number), holder: text(item.holder),
    }] : []
  })
  const notices = items(body.notices).map((item, index) => ({
    id: text(item.id) || `notice-${index + 1}`, title: text(item.title), body: text(item.body),
  }))
  const interview = items(body.interview).map((item, index) => ({
    id: text(item.id) || `interview-${index + 1}`,
    question: text(item.question), groomAnswer: text(item.groomAnswer), brideAnswer: text(item.brideAnswer),
  }))
  const font = retiredReviewFontIds.has(text(body.font)) ? 'cafe24-oneprettynight' : fontOptions.find(option => option.id === body.font)?.id ?? defaults.font
  const weddingTime = text(basic.weddingTime)
  const guestbookEnabled = guestbook.enabled === true

  return {
    ...defaults,
    managementTitle, font,
    groomName: text(basic.groomName), brideName: text(basic.brideName), date: text(basic.weddingDate),
    time: /^\d{2}:\d{2}:\d{2}$/.test(weddingTime) ? weddingTime.slice(0, 5) : weddingTime,
    venueName: text(venue.name), hall: text(venue.hall), address: text(venue.address),
    placeId: text(venue.placeId), lat, lng,
    locationConfirmed: (source !== 'draft' || venue.locationConfirmed !== false) &&
      lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && hasText(text(venue.address)),
    greeting: { enabled: [greetingTitle, greetingBody].some(hasText), title: greetingTitle, body: greetingBody },
    heroPhoto: decodeInvitationPhoto(body.coverPhoto, 'cover', allowStorageKey),
    gallery, galleryEnabled: gallery.length > 0,
    parents, parentsEnabled: parents.length > 0,
    contacts, contactsEnabled: contacts.some(contact => contact.public),
    accounts, accountsEnabled: accounts.length > 0,
    transport: { enabled: [transit, parking, shuttle].some(hasText), transit, parking, shuttle },
    notices, noticesEnabled: notices.length > 0,
    interview: { enabled: interview.length > 0, title: INTERVIEW_TITLE, items: interview },
    rsvp: { enabled: rsvp.enabled === true, title: text(rsvp.title), description: text(rsvp.description) },
    guestbookEnabled, guestbookPhoto: guestbookEnabled ? decodeInvitationPhoto(guestbook.photo, 'guestbook', allowStorageKey) : null,
    shareTitle: text(share.title), shareDescription: text(share.description),
  }
}

async function encodePhoto(photo: Photo): Promise<DraftPhoto> {
  const { id, focalX, focalY, zoom, storageKey } = photo
  const placement = { id, focalX, focalY, zoom }
  if (storageKey) return { ...placement, storageKey }
  if (photo.status !== 'ready' || !/^data:image\/(jpeg|png);base64,/i.test(photo.url)) {
    throw new Error('사진을 다시 선택해 주세요')
  }
  const bytes = await (await fetch(photo.url)).blob()
  const extension = bytes.type === 'image/png' ? 'png' : 'jpeg'
  const name = photo.name.replace(/\.[^.]+$/, '') || 'invitation'
  return { ...placement, file: new File([bytes], `${name}.${extension}`, { type: bytes.type }) }
}

export async function encodeInvitationDraft(content: InvitationContent, version: number): Promise<InvitationDraftUpdate> {
  const [coverPhoto, photos, guestbookPhoto] = await Promise.all([
    content.heroPhoto ? encodePhoto(content.heroPhoto) : null,
    Promise.all(content.gallery.map(encodePhoto)),
    content.guestbookEnabled && content.guestbookPhoto ? encodePhoto(content.guestbookPhoto) : null,
  ])
  const { groomName, brideName, date, time, venueName, hall, address, locationConfirmed, lat, lng } = content
  const { title, body } = content.greeting
  const { transit, parking, shuttle } = content.transport
  return {
    managementTitle: content.managementTitle, version,
    body: {
      font: content.font,
      basic: { groomName, brideName, weddingDate: date || null, weddingTime: /^\d{2}:\d{2}$/.test(time) ? `${time}:00` : time || null },
      venue: { name: venueName, hall, address, lat: locationConfirmed ? lat : null, lng: locationConfirmed ? lng : null },
      coverPhoto,
      gallery: { photos },
      greeting: { title, body },
      parents: { items: content.parents.map(({ id, side, relation, name, phone, public: visible }) => ({
        id, side, relation, name, phone: visible ? phone : '',
      })) },
      contacts: { items: content.contacts.filter(person => person.public && hasText(person.phone)).map(({ id, side, phone }) => ({ id, side, phone })) },
      accounts: { items: content.accounts },
      transport: { transit, parking, shuttle },
      notices: { items: content.notices },
      interview: { items: content.interview.items },
      rsvp: content.rsvp.enabled ? content.rsvp : { enabled: false, title: '', description: '' },
      guestbook: { enabled: content.guestbookEnabled, photo: guestbookPhoto },
      share: { title: content.shareTitle, description: content.shareDescription },
    },
  }
}
