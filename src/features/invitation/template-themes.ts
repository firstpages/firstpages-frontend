export type InvitationSection = 'greeting' | 'contacts' | 'calendar' | 'gallery' | 'interview' | 'location' | 'notices' | 'accounts' | 'rsvp' | 'guestbook'
export interface TemplatePresentation { style: string; sections: readonly InvitationSection[] }

const presentations: Record<string, TemplatePresentation> = {
  'heart-note': { style: 'heart-note', sections: ['greeting', 'calendar', 'gallery', 'interview', 'location', 'notices', 'accounts', 'rsvp', 'guestbook', 'contacts'] },
  'ever-after': { style: 'classic', sections: ['greeting', 'calendar', 'gallery', 'interview', 'location', 'notices', 'accounts', 'rsvp', 'guestbook', 'contacts'] },
  'blooming-day': { style: 'garden', sections: ['greeting', 'gallery', 'calendar', 'interview', 'location', 'notices', 'rsvp', 'accounts', 'guestbook', 'contacts'] },
  'our-moment': { style: 'editorial', sections: ['gallery', 'greeting', 'interview', 'calendar', 'location', 'rsvp', 'accounts', 'notices', 'guestbook', 'contacts'] },
  'dear-you': { style: 'letter', sections: ['greeting', 'interview', 'gallery', 'calendar', 'notices', 'location', 'accounts', 'rsvp', 'guestbook', 'contacts'] },
  'date-stack': { style: 'date-poster', sections: ['calendar', 'greeting', 'gallery', 'interview', 'location', 'rsvp', 'notices', 'accounts', 'guestbook', 'contacts'] },
  'paper-cover': { style: 'book', sections: ['greeting', 'interview', 'gallery', 'notices', 'calendar', 'location', 'accounts', 'rsvp', 'guestbook', 'contacts'] },
  'photo-letter': { style: 'photo-journal', sections: ['gallery', 'greeting', 'calendar', 'location', 'interview', 'notices', 'rsvp', 'accounts', 'guestbook', 'contacts'] },
  'quiet-vow': { style: 'quiet', sections: ['greeting', 'calendar', 'gallery', 'location', 'interview', 'accounts', 'rsvp', 'notices', 'guestbook', 'contacts'] },
  'our-cinema': { style: 'cinema', sections: ['gallery', 'interview', 'greeting', 'calendar', 'location', 'rsvp', 'accounts', 'notices', 'guestbook', 'contacts'] },
  'sage-frame': { style: 'framed', sections: ['greeting', 'calendar', 'notices', 'gallery', 'location', 'interview', 'accounts', 'rsvp', 'guestbook', 'contacts'] },
  'polaroid-note': { style: 'scrapbook', sections: ['gallery', 'greeting', 'interview', 'calendar', 'notices', 'location', 'rsvp', 'accounts', 'guestbook', 'contacts'] },
  'with-love': { style: 'romantic', sections: ['greeting', 'gallery', 'interview', 'calendar', 'location', 'accounts', 'notices', 'rsvp', 'guestbook', 'contacts'] },
  // Existing invitations keep rendering even when these designs are no longer selectable.
  'green-canopy': { style: 'garden', sections: ['greeting', 'gallery', 'calendar', 'interview', 'location', 'notices', 'rsvp', 'accounts', 'guestbook', 'contacts'] },
  'panel-poster': { style: 'editorial', sections: ['gallery', 'greeting', 'interview', 'calendar', 'location', 'rsvp', 'accounts', 'notices', 'guestbook', 'contacts'] },
}

export function getTemplatePresentation(templateId: string): TemplatePresentation {
  return presentations[templateId] ?? presentations['ever-after']
}

/** Only uniform, single-column photo sequences become horizontal pages. */
export function usesSwipeGallery(templateId: string): boolean {
  return ['classic', 'editorial', 'letter', 'book', 'quiet', 'framed', 'romantic'].includes(getTemplatePresentation(templateId).style)
}
