import { isAxiosError } from 'axios'
import { z } from 'zod'
import { http, publicHttp } from '@/lib/http'
import { decodeInvitationBody, decodeInvitationPhoto, encodeInvitationDraft } from './body-api'
import { updateInvitationDraft } from './draft-api'
import type { Invitation, InvitationContent, Photo } from './types'

const positiveId = z.int().positive().transform(String)
const version = z.int().nonnegative()
const draftStatus = z.literal('DRAFT')
const publishedStatus = z.literal('PUBLISHED')
const status = z.union([draftStatus, publishedStatus])
const body = z.record(z.string(), z.unknown())
const summarySchema = z.object({
  id: positiveId,
  managementTitle: z.string(),
  templateName: z.string(),
  status,
  weddingDate: z.string().nullable(),
  updatedAt: z.string().nullish(),
  coverPhoto: body.nullable(),
})
const detailSchema = z.object({
  id: positiveId,
  managementTitle: z.string(),
  templateCode: z.string().min(1),
  publicId: z.string().min(1),
  status, version,
  updatedAt: z.string().min(1),
  body,
})
const responseEnvelope = z.object({ success: z.literal(true), data: z.unknown() })

function readData<T extends z.ZodType>(response: unknown, schema: T): z.output<T> {
  return schema.parse(responseEnvelope.parse(response).data)
}

const invitationPath = (id: string) => `/invitations/${encodeURIComponent(id)}`

export const invitationListKey = (ownerId?: string) => ['invitations', ownerId] as const
export const publicInvitationKey = (publicId?: string) =>
  publicId === undefined ? ['public-invitation'] as const : ['public-invitation', publicId] as const

export type InvitationSummary = Omit<z.output<typeof summarySchema>, 'coverPhoto'> & { coverPhoto: Photo | null }

export class InvitationReloadRequiredError extends Error {
  readonly version: number

  constructor(version: number, cause?: unknown) {
    super('저장됐어요. 최신 내용을 확인해 주세요', { cause })
    this.name = 'InvitationReloadRequiredError'
    this.version = version
  }
}

export function isInvitationVersionConflict(error: unknown) {
  return error instanceof InvitationReloadRequiredError ||
    (isAxiosError(error) && error.response?.status === 409)
}

function keepSavedPhotoPreviews(saved: InvitationContent, submitted: InvitationContent): InvitationContent {
  const previews = new Map(
    [submitted.heroPhoto, ...submitted.gallery, submitted.guestbookPhoto].flatMap(photo => photo ? [[photo.id, photo] as const] : []),
  )
  const withPreview = (photo: Photo) => {
    if (photo.url || !photo.storageKey) return photo
    const preview = previews.get(photo.id)
    if (!preview || (preview.storageKey && preview.storageKey !== photo.storageKey)) return photo
    return { ...photo, url: preview.url, name: preview.name }
  }
  return {
    ...saved,
    heroPhoto: saved.heroPhoto ? withPreview(saved.heroPhoto) : null,
    gallery: saved.gallery.map(withPreview),
    guestbookPhoto: saved.guestbookPhoto ? withPreview(saved.guestbookPhoto) : null,
  }
}

export const invitationsApi = {
  async list(signal?: AbortSignal): Promise<InvitationSummary[]> {
    const response = await http.get<unknown>('/invitations', { signal })
    return readData(response.data, z.array(summarySchema)).map(item => ({
      ...item,
      coverPhoto: decodeInvitationPhoto(item.coverPhoto, `${item.id}-cover`),
    }))
  },

  async getDetail(id: string, ownerId = '', signal?: AbortSignal): Promise<Invitation> {
    const response = await http.get<unknown>(invitationPath(id), { signal })
    const detail = readData(response.data, detailSchema)
    return {
      id: detail.id, ownerId, publicId: detail.publicId, status: detail.status, version: detail.version, updatedAt: detail.updatedAt,
      content: decodeInvitationBody(detail.body, detail.templateCode, { managementTitle: detail.managementTitle }),
      published: null,
    }
  },

  async create(templateId: number) {
    const response = await http.post<unknown>('/invitations', { templateId })
    return readData(response.data, z.object({ id: positiveId, status: draftStatus }))
  },

  async save(id: string, content: InvitationContent, expectedVersion: number, ownerId?: string): Promise<Invitation> {
    const request = await encodeInvitationDraft(content, expectedVersion)
    const saved = await updateInvitationDraft(id, request).catch(error => {
      if (isAxiosError(error) && error.response?.status === 413) {
        throw new Error('사진 용량을 줄여 주세요', { cause: error })
      }
      throw error
    })
    let latest: Invitation
    try {
      latest = await invitationsApi.getDetail(id, ownerId)
    } catch (error) {
      throw new InvitationReloadRequiredError(saved.version, error)
    }
    if (latest.version !== saved.version) throw new InvitationReloadRequiredError(saved.version)
    return { ...latest, content: keepSavedPhotoPreviews(latest.content, content) }
  },

  async publish(id: string, expectedVersion: number) {
    const response = await http.post<unknown>(`${invitationPath(id)}/publish`, { version: expectedVersion })
    return readData(response.data, z.object({ id: positiveId, status: publishedStatus, publicId: z.string().min(1), version }))
  },

  async unpublish(id: string): Promise<void> {
    const response = await http.delete<unknown>(`${invitationPath(id)}/publication`)
    readData(response.data, z.null())
  },

  async delete(id: string): Promise<void> {
    const response = await http.delete<unknown>(invitationPath(id))
    readData(response.data, z.null())
  },

  async getPublic(publicId: string) {
    try {
      const response = await publicHttp.get<unknown>(`/public/invitations/${encodeURIComponent(publicId)}`, {
        fetchOptions: { cache: 'no-store' },
      })
      const invitation = readData(response.data, z.object({ publicId: z.string().min(1), templateCode: z.string().min(1), body }))
      return {
        publicId: invitation.publicId,
        content: decodeInvitationBody(invitation.body, invitation.templateCode, { source: 'public' }),
      }
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null
      throw error
    }
  },
}
