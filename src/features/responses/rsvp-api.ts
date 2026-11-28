import { isAxiosError } from 'axios'
import { z } from 'zod'
import { http } from '@/lib/http'

const envelope = z.object({ success: z.literal(true), data: z.unknown() })
const count = z.int().nonnegative()
const side = z.enum(['GROOM', 'BRIDE'])
const sideSummary = z.object({ attendingGuests: count, declinedResponses: count, mealGuests: count })
const responseItem = z.object({
  id: z.int().positive(),
  guestName: z.string(),
  guestSide: side,
  attending: z.boolean(),
  companionCount: count.nullable().optional(),
  mealCount: count.nullable().optional(),
  createdAt: z.string(),
})
const responsePage = z.object({
  responses: z.object({
    page: count,
    size: z.int().positive(),
    totalElements: count,
    totalPages: count,
    items: z.array(responseItem),
  }),
  summary: z.object({ groom: sideSummary, bride: sideSummary }),
})

type RsvpRequest = {
  guestName: string
  guestSide: z.infer<typeof side>
  phoneLastFour: string
} & ({ attending: false } | { attending: true; companionCount: number; mealCount: number })

export type RsvpUpdateRequest = {
  guestName: string
  guestSide: z.infer<typeof side>
  attending: boolean
  companionCount: number
  mealCount: number
}

const collectionPath = (invitationId: string) => `/invitations/${encodeURIComponent(invitationId)}/rsvps`
const responsePath = (invitationId: string, responseId: string) => `${collectionPath(invitationId)}/${encodeURIComponent(responseId)}`

export function rsvpErrorCode(error: unknown) {
  return isAxiosError<{ code?: string }>(error) ? error.response?.data?.code : undefined
}

export const rsvpApi = {
  async create(publicId: string, request: RsvpRequest) {
    const { data } = await http.post<unknown>(`/public/invitations/${encodeURIComponent(publicId)}/rsvps`, request)
    z.null().parse(envelope.parse(data).data)
  },

  async update(invitationId: string, responseId: string, request: RsvpUpdateRequest) {
    const { data } = await http.put<unknown>(responsePath(invitationId, responseId), request)
    return responseItem.parse(envelope.parse(data).data)
  },

  async delete(invitationId: string, responseId: string) {
    const { data } = await http.delete<unknown>(responsePath(invitationId, responseId))
    z.null().parse(envelope.parse(data).data)
  },

  async listAll(invitationId: string, signal?: AbortSignal) {
    const path = collectionPath(invitationId)
    const fetchPage = async (page: number) => {
      const { data } = await http.get<unknown>(path, { params: { page, size: 20 }, signal })
      return responsePage.parse(envelope.parse(data).data)
    }
    const first = await fetchPage(0)
    const items = new Map(first.responses.items.map(item => [item.id, item]))
    for (let page = 1; page < first.responses.totalPages; page++) {
      const { responses } = await fetchPage(page)
      for (const item of responses.items) items.set(item.id, item)
    }
    return { summary: first.summary, items: [...items.values()] }
  },
}
