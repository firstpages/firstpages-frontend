import { MAX_GALLERY_PHOTOS } from './photo-limits'
import type { GuestbookEntry, Invitation, Photo, RsvpEntry, Template } from './types'
import { getTemplateSampleContent, sampleContent } from '@/features/templates/catalog'
import { createCompletePreviewContent } from '@/features/templates/complete-preview'

export interface CompleteSamplePhotos {
  heroPhoto: Photo
  gallery: readonly Photo[]
  guestbookPhoto: Photo
}

export interface CompleteSamplePhotoBatch {
  id: string
  titleLabel?: string
  /** null explicitly selects the template's approved illustration samples. */
  photosByTemplate: Readonly<Record<string, CompleteSamplePhotos | null>>
}

/** Fictional, complete example for local browser testing; separate from template defaults. */
export function createCompleteSample({ ownerId, invitationId, publicId, template, photos, titleLabel = '사진 견본' }: { ownerId: string; invitationId: string; publicId: string; template?: Template; photos?: CompleteSamplePhotos; titleLabel?: string }) {
  const content = template ? getTemplateSampleContent(template) : createCompletePreviewContent(sampleContent)
  content.managementTitle = template ? `[견본] ${template.name} · 지훈·서연` : '[견본] 지훈·서연의 결혼식'
  content.gallery = [content.heroPhoto!, ...content.gallery].slice(0, MAX_GALLERY_PHOTOS).map((photo, index) => ({ ...photo, id: `complete-gallery-${index + 1}` }))
  if (photos) {
    content.managementTitle = `[${titleLabel}] ${template?.name ?? '첫장'} · 지훈·서연`
    content.heroPhoto = { ...photos.heroPhoto, id: `${invitationId}-hero` }
    content.gallery = photos.gallery.slice(0, MAX_GALLERY_PHOTOS).map((photo, index) => ({ ...photo, id: `${invitationId}-gallery-${index + 1}` }))
    content.guestbookPhoto = { ...photos.guestbookPhoto, id: `${invitationId}-guestbook` }
  }
  const createdAt = '2026-10-25T03:00:00.000Z'
  const invitation: Invitation = {
    id: invitationId, publicId, ownerId,
    status: 'PUBLISHED', version: 1, content, published: structuredClone(content), updatedAt: new Date().toISOString(),
  }
  const guestbook: GuestbookEntry[] = [
    { id: 'complete-message-1', invitationId: invitation.id, name: '박민지', message: '두 사람의 새로운 시작을 진심으로 축하해!\n지금처럼 서로를 아끼며 오래오래 행복하길 바라.', createdAt },
    { id: 'complete-message-2', invitationId: invitation.id, name: '정현우', message: '함께 웃는 모습이 참 잘 어울려요. 소중한 날에 초대해 줘서 고마워요. 예식장에서 반갑게 만나요!', createdAt: '2026-10-25T03:10:00.000Z' },
    { id: 'complete-message-3', invitationId: invitation.id, name: '이수진', message: '오늘의 설렘을 오래 간직하며 예쁜 날들을 만들어 가길! 두 사람의 첫 장을 응원할게요.', createdAt: '2026-10-25T03:20:00.000Z' },
  ]
  const responses: RsvpEntry[] = [
    { id: 'complete-response-1', invitationId: invitation.id, name: '박민지', status: 'attending', side: 'groom', createdAt },
    { id: 'complete-response-2', invitationId: invitation.id, name: '정현우', status: 'attending', side: 'bride', createdAt },
    { id: 'complete-response-3', invitationId: invitation.id, name: '이수진', status: 'declining', side: 'bride', createdAt },
  ]
  return {
    invitation,
    guestbook: guestbook.map((entry, index) => ({ ...entry, id: `${invitationId}-message-${index + 1}` })),
    responses: responses.map((entry, index) => ({ ...entry, id: `${invitationId}-response-${index + 1}` })),
  }
}
