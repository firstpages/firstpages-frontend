import type { Contact, InvitationContent, Side } from '@/features/invitations/types'

export interface InvitationContactPerson {
  id: string
  relation: string
  name: string
  phone: string
  href: string
}
export interface InvitationContactGroup { side: Side; people: InvitationContactPerson[] }

export function contactPhoneHref(phone: string): string | null {
  const value = phone.trim()
  if (!/^[+\d ()-]{7,20}$/.test(value)) return null
  const number = value.replace(/[ ()-]/g, '')
  return /^\+?\d{7,15}$/.test(number) ? `tel:${number}` : null
}

/** Only explicitly public, enabled phone contacts reach preview or public markup. */
export function getInvitationContactGroups(content: InvitationContent): InvitationContactGroup[] {
  const entries: { person: Contact; kind: 'couple' | 'parent' }[] = [
    ...(content.contactsEnabled ? content.contacts.map(person => ({ person, kind: 'couple' as const })) : []),
    ...(content.parentsEnabled ? content.parents.map(person => ({ person, kind: 'parent' as const })) : []),
  ]
  return (['groom', 'bride'] as const).flatMap(side => {
    const people = entries.flatMap(({ person, kind }): InvitationContactPerson[] => {
      if (person.side !== side || !person.public) return []
      const href = contactPhoneHref(person.phone)
      const name = person.name.trim() || (kind === 'couple' ? (side === 'groom' ? content.groomName : content.brideName).trim() : '')
      if (!href || !name) return []
      return [{ id: `${kind}:${person.id}`, relation: person.relation.trim() || (side === 'groom' ? '신랑' : '신부'), name, phone: person.phone.trim(), href }]
    })
    return people.length ? [{ side, people }] : []
  })
}
