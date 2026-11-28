import type { GuestbookEntry, RsvpEntry, Side } from '@/features/invitations/types'

export function responseSide(value: unknown): Side | null {
  return value === 'groom' || value === 'bride' ? value : null
}

/** Keep submitted responses while removing retired editing identity and timestamps. */
export function normalizeRsvpEntry(source: RsvpEntry): RsvpEntry {
  return {
    id: source.id, invitationId: source.invitationId, name: source.name,
    status: source.status, side: responseSide(source.side), createdAt: source.createdAt,
  }
}

/** Old ambiguous responses remain unclassified instead of counting on both sides. */
export function summarizeRsvps(entries: RsvpEntry[]) {
  const attending = entries.filter(entry => entry.status === 'attending')
  return {
    total: entries.length,
    attending: attending.length,
    declining: entries.filter(entry => entry.status === 'declining').length,
    groom: attending.filter(entry => entry.side === 'groom').length,
    bride: attending.filter(entry => entry.side === 'bride').length,
    unclassified: attending.filter(entry => responseSide(entry.side) === null).length,
  }
}

/** Preserve old messages while discarding retired request/password fields. */
export function normalizeGuestbookEntry(source: GuestbookEntry): GuestbookEntry {
  return {
    id: source.id, invitationId: source.invitationId, name: source.name,
    message: source.message, createdAt: source.createdAt,
  }
}
