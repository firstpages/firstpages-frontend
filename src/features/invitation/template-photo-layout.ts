import type { InvitationPhotoKind } from '@/features/invitations/types'

/**
 * Fallback crop windows for a 430px invitation canvas (width / height).
 * Use the rendered image's content-box ratio when it is available: several
 * covers have fluid heights, and framed galleries include asymmetric borders.
 * This map describes user photos, not the uncropped sample illustrations.
 */
const heroRatios: Record<string, number> = {
  'ever-after': 4 / 5,
  'blooming-day': 4 / 5,
  'our-moment': 4 / 5,
  'dear-you': 4 / 5,
  // Two-column date poster, after padding and the gap in its 720px grid.
  'date-stack': 211.21875 / 474.71875,
  'paper-cover': 5 / 9,
  // Full-height photo letter with a bottom paper gradient; long copy can grow it.
  'photo-letter': 430 / 760,
  // Independent portrait frame keeps text and paper overlays outside the photo.
  'quiet-vow': 3 / 4,
  // Film frame excludes its 1px border; the photo's maximum outer height is 320px.
  'our-cinema': 372 / 318,
  // Outer 28px padding, paper's 1px border and 24px padding on each side.
  'sage-frame': 324 / 296,
  'polaroid-note': 342 / 300,
  'with-love': 430 / 680,
  // Retired layouts remain available for existing saved invitations.
  'green-canopy': 430 / 720,
  'panel-poster': ((430 - 24) * 2 / 2.76) / 310,
}

/** Gallery index is zero-based and follows the invitation's displayed order. */
export function getTemplatePhotoAspectRatio(templateId: string, kind: InvitationPhotoKind, index = 0): number {
  if (kind === 'guestbook') return 1
  if (kind === 'hero') return heroRatios[templateId] ?? 4 / 5
  const third = (Math.max(0, Math.floor(index)) + 1) % 3 === 0
  switch (templateId) {
    case 'blooming-day':
    case 'green-canopy': return third ? 4 / 3 : 3 / 5
    case 'our-moment':
    case 'panel-poster': return 5 / 4
    // The square paper includes 8px top/sides and a 28px bottom frame.
    case 'dear-you': return 334 / 314
    case 'date-stack': return third ? 16 / 9 : 4 / 5
    case 'paper-cover': return 4 / 5
    case 'sage-frame': return 1
    case 'photo-letter':
    case 'quiet-vow': return 3 / 4
    // Its third image keeps the older 4:3 spread rule; all exclude a 1px border.
    case 'our-cinema': return third ? 372 / 278.5 : 372 / 231.75
    // 5px top/sides, 18px bottom; every third frame spans the gallery at 92% width.
    case 'polaroid-note': return third ? 312 / 218.5 : 157 / (167 / (3 / 4) - 23)
    default: return 4 / 5
  }
}
