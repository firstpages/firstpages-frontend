import { http } from '@/lib/http'
import { z } from 'zod'
import { MAX_GALLERY_PHOTOS } from './photo-limits'
import type { Account, Contact, InterviewItem, InvitationContent, Photo } from './types'

type PhotoPlacement = Pick<Photo, 'focalX' | 'focalY' | 'zoom'>
export type DraftPhoto = PhotoPlacement & (
  | { id: string; storageKey: string }
  | { id: string; file: File }
)

export interface InvitationDraftUpdate {
  managementTitle: string
  version: number
  body: {
    font: InvitationContent['font']
    basic: {
      groomName: string
      brideName: string
      weddingDate: string | null
      weddingTime: string | null
    }
    venue: { name: string; hall: string; address: string; lat: number | null; lng: number | null }
    coverPhoto: DraftPhoto | null
    greeting: Pick<InvitationContent['greeting'], 'title' | 'body'>
    gallery: { photos: DraftPhoto[] }
    parents: { items: Omit<Contact, 'public'>[] }
    contacts: { items: Pick<Contact, 'id' | 'side' | 'phone'>[] }
    accounts: { items: Account[] }
    transport: Omit<InvitationContent['transport'], 'enabled'>
    notices: { items: InvitationContent['notices'] }
    interview: { items: InterviewItem[] }
    rsvp: InvitationContent['rsvp']
    guestbook: { enabled: boolean; photo: DraftPhoto | null }
    share: { title: string; description: string }
  }
}

export function buildInvitationDraftRequest(update: InvitationDraftUpdate) {
  if (update.body.gallery.photos.length > MAX_GALLERY_PHOTOS) {
    throw new Error(`갤러리 사진은 최대 ${MAX_GALLERY_PHOTOS}장이에요.`)
  }

  const files = new Map<string, File>()
  const photoReference = (photo: DraftPhoto, getFileRef: () => string) => {
    const { id, focalX, focalY, zoom } = photo
    const placement = { focalX, focalY, zoom }
    if ('file' in photo) {
      const fileRef = getFileRef()
      files.set(fileRef, photo.file)
      return { id, fileRef, ...placement }
    }
    return { id, storageKey: photo.storageKey, ...placement }
  }

  const { body } = update
  let galleryUpload = 0
  const request = {
    managementTitle: update.managementTitle,
    version: update.version,
    body: {
      ...body,
      coverPhoto: body.coverPhoto ? photoReference(body.coverPhoto, () => 'cover-upload') : null,
      gallery: { photos: body.gallery.photos.map(photo => photoReference(photo, () => `gallery-upload-${++galleryUpload}`)) },
      guestbook: {
        enabled: body.guestbook.enabled,
        photo: body.guestbook.enabled && body.guestbook.photo
          ? photoReference(body.guestbook.photo, () => 'guestbook-upload')
          : null,
      },
    },
  }

  if (files.size === 0) return request

  const form = new FormData()
  form.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'request.json')
  for (const [name, file] of files) form.append(name, file)
  return form
}

const updateResponse = z.object({
  success: z.literal(true),
  data: z.object({ id: z.int().positive(), version: z.int().nonnegative() }),
})

export async function updateInvitationDraft(invitationId: string | number, update: InvitationDraftUpdate) {
  const response = await http.put<unknown>(
    `/invitations/${encodeURIComponent(invitationId)}`,
    buildInvitationDraftRequest(update),
  )
  return updateResponse.parse(response.data).data
}
