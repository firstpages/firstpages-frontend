import type { InvitationFontId } from '@/features/templates/fonts'

export type Side = 'groom' | 'bride'
export type FontPreset = InvitationFontId
export type InvitationPhotoKind = 'hero' | 'gallery' | 'guestbook'
export interface Photo {
  id: string
  url: string
  storageKey?: string
  name: string
  status: 'processing' | 'ready' | 'error'
  focalX: number
  focalY: number
  zoom: number
}
export interface Contact {
  id: string
  side: Side
  relation: string
  name: string
  phone: string
  public: boolean
}
export interface Account {
  id: string
  side: Side
  relation: string
  bank: string
  number: string
  holder: string
}
export interface InterviewItem { id: string; question: string; groomAnswer: string; brideAnswer: string }
export interface InvitationContent {
  managementTitle: string
  groomName: string
  brideName: string
  date: string
  time: string
  venueName: string
  hall: string
  address: string
  placeId: string
  lat: number | null
  lng: number | null
  locationConfirmed: boolean
  greeting: { enabled: boolean; title: string; body: string }
  heroPhoto: Photo | null
  gallery: Photo[]
  galleryEnabled: boolean
  parents: Contact[]
  parentsEnabled: boolean
  contacts: Contact[]
  contactsEnabled: boolean
  accounts: Account[]
  accountsEnabled: boolean
  transport: { enabled: boolean; transit: string; parking: string; shuttle: string }
  notices: { id: string; title: string; body: string }[]
  noticesEnabled: boolean
  interview: { enabled: boolean; title: string; items: InterviewItem[] }
  rsvp: { enabled: boolean; title: string; description: string }
  guestbookEnabled: boolean
  guestbookPhoto: Photo | null
  templateId: string
  templateVersion: number
  font: FontPreset
  accent: string
  shareTitle: string
  shareDescription: string
}
export interface Invitation {
  id: string
  ownerId: string
  publicId: string
  status: 'DRAFT' | 'PUBLISHED'
  version: number
  content: InvitationContent
  published: InvitationContent | null
  updatedAt: string
}
export interface User { id: string; name: string; provider: 'demo' | 'kakao' }
export type TemplateLayout = 'just-one-day' | 'cover-b' | 'photo-backdrop' | 'wide-green-day' | 'side-by-side' | 'same-pace' | 'border-card' | 'panel-poster' | 'slow-and-clear' | 'with-love' | 'heart-note'
export interface TemplatePalette {
  surface: string
  text: string
  muted: string
  line: string
  onAccent: string
}
export interface Template {
  id: string
  name: string
  subtitle: string
  description: string
  tags: string[]
  theme: 'minimal' | 'floral' | 'photo' | 'handwriting'
  background: string
  paper?: 'ivory' | 'white'
  accent: string
  cover: string
  active: boolean
  font: FontPreset
  version: number
  layout?: TemplateLayout
  palette?: TemplatePalette
}
export interface RsvpEntry {
  id: string
  invitationId: string
  name: string
  status: 'attending' | 'declining'
  side: Side | null
  createdAt: string
}
export interface GuestbookEntry { id: string; invitationId: string; name: string; message: string; createdAt: string }
export interface RsvpInput { name: string; status: 'attending' | 'declining'; side: Side }
