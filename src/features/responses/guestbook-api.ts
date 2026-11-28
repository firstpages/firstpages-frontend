import { isAxiosError } from 'axios'
import { z } from 'zod'
import { http } from '@/lib/http'

const envelope = z.object({ success: z.literal(true), data: z.unknown() })
const pageSchema = z.object({
  page: z.int().nonnegative(),
  size: z.int().positive(),
  totalElements: z.int().nonnegative(),
  totalPages: z.int().nonnegative(),
  items: z.array(z.object({
    id: z.int().positive().transform(String),
    authorName: z.string(),
    message: z.string(),
    createdAt: z.string(),
  })),
})

export const guestbookLimits = { name: 20, message: 500 } as const
const pageSize = 20
const ownerPath = (invitationId: string) => `/invitations/${encodeURIComponent(invitationId)}/guestbooks`

export function guestbookErrorCode(error: unknown) {
  return isAxiosError<{ code?: string }>(error) ? error.response?.data?.code : undefined
}

export const guestbookApi = {
  async create(publicId: string, request: { authorName: string; message: string }) {
    const { data } = await http.post<unknown>(`/public/invitations/${encodeURIComponent(publicId)}/guestbooks`, request)
    z.null().parse(envelope.parse(data).data)
  },

  async list(invitationId: string, page: number, signal?: AbortSignal) {
    const { data } = await http.get<unknown>(ownerPath(invitationId), { params: { page, size: pageSize }, signal })
    const result = pageSchema.parse(envelope.parse(data).data)
    return { ...result, items: result.items.map(({ authorName, ...item }) => ({ ...item, invitationId, name: authorName })) }
  },

  async delete(invitationId: string, guestbookId: string) {
    const { data } = await http.delete<unknown>(`${ownerPath(invitationId)}/${encodeURIComponent(guestbookId)}`)
    z.null().parse(envelope.parse(data).data)
  },
}
