import type { Invitation, InvitationContent } from './types'

type FontBackup = { draft: InvitationContent['font']; published: InvitationContent['font'] | null }
export interface FontReviewData { invitations: Invitation[]; fontReviewV1?: Record<string, FontBackup>; fontReviewV2?: Record<string, FontBackup> }

/** One-time local review migration. Backups allow restoring the previous font choices. */
export function applyFontReview(data: FontReviewData): boolean {
  let changed = false
  for (const invitation of data.invitations) {
    // Heart Note was added after this temporary Cafe24 review migration.
    if (invitation.content.templateId === 'heart-note') continue
    if (data.fontReviewV2?.[invitation.id]) continue
    data.fontReviewV2 ??= {}
    data.fontReviewV2[invitation.id] = { draft: invitation.content.font, published: invitation.published?.font ?? null }
    invitation.content.font = 'cafe24-oneprettynight'
    if (invitation.published) invitation.published.font = 'cafe24-oneprettynight'
    changed = true
  }
  return changed
}
