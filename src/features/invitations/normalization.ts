import type { Contact, InvitationContent } from './types'
import { retiredReviewFontIds } from '@/features/templates/fonts'
import { templates } from '@/features/templates/catalog'
import { normalizeSamplePhoto } from '@/features/templates/sample-images'

function normalizeContact(contact: Contact): Contact {
  const legacy = contact as Contact & { deceased?: boolean }
  return {
    id: contact.id,
    side: contact.side,
    relation: contact.relation,
    name: contact.name,
    phone: contact.phone,
    public: legacy.deceased === true ? false : contact.public,
  }
}

export function normalizeInvitationContent(source: InvitationContent): InvitationContent {
  const content = structuredClone(source)
  if (retiredReviewFontIds.has(content.font)) content.font = 'cafe24-oneprettynight'
  // Keep the persisted field compatible; the template owns its palette.
  const template = templates.find(item => item.id === content.templateId && item.version === content.templateVersion)
  if (template) content.accent = template.accent
  if (content.heroPhoto) content.heroPhoto = normalizeSamplePhoto(content.heroPhoto)
  content.guestbookPhoto = content.guestbookPhoto ? normalizeSamplePhoto(content.guestbookPhoto) : null
  content.gallery = content.gallery.map(normalizeSamplePhoto)
  content.parents = content.parents.map(normalizeContact)
  content.contacts = content.contacts.map(normalizeContact)
  return content
}
