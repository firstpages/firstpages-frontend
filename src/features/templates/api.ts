import { queryOptions, skipToken, useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { publicHttp } from '@/lib/http'
import { decodeInvitationBody } from '@/features/invitations/body-api'
import type { InvitationContent, Template } from '@/features/invitations/types'
import { templates } from './catalog'
import { fontOptions, retiredReviewFontIds } from './fonts'

const templateSummarySchema = z.object({
  id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  code: z.string().min(1),
  name: z.string(),
  subtitle: z.string(),
  tags: z.array(z.string()),
  coverUrl: z.string(),
})
const templateDetailSchema = templateSummarySchema.extend({
  description: z.string(),
  defaultFontKey: z.string(),
  previewBody: z.record(z.string(), z.unknown()).nullable(),
})
const listEnvelope = z.object({ success: z.literal(true), data: z.array(templateSummarySchema) })
const detailEnvelope = z.object({ success: z.literal(true), data: templateDetailSchema })

export type TemplateSummary = Template & { templateId: number }
type TemplateDetail = TemplateSummary & { sample: InvitationContent | null }

function toTemplateSummary(data: z.infer<typeof templateSummarySchema>): TemplateSummary | null {
  const design = templates.find(template => template.id === data.code && template.active)
  if (!design) return null
  return {
    ...design,
    templateId: data.id,
    name: data.name,
    subtitle: data.subtitle,
    tags: data.tags,
    cover: data.coverUrl,
  }
}

function decodeTemplateSample(body: Record<string, unknown>, template: Template): InvitationContent {
  // Older DB exports stored the preview in the frontend renderer's flat format.
  const previewBody = !('basic' in body) && 'groomName' in body ? {
    ...body,
    basic: { groomName: body.groomName, brideName: body.brideName, weddingDate: body.date, weddingTime: body.time },
    venue: { name: body.venueName, hall: body.hall, address: body.address, placeId: body.placeId, lat: body.lat, lng: body.lng },
    coverPhoto: body.heroPhoto,
    gallery: { photos: body.gallery },
    parents: { items: body.parents },
    contacts: { items: body.contacts },
    accounts: { items: body.accounts },
    notices: { items: body.notices },
    guestbook: { enabled: body.guestbookEnabled, photo: body.guestbookPhoto },
    share: { title: body.shareTitle, description: body.shareDescription },
  } : body

  return decodeInvitationBody({ font: template.font, ...previewBody }, template.id, { source: 'sample' })
}

export const templatesApi = {
  async list(signal?: AbortSignal): Promise<TemplateSummary[]> {
    const response = await publicHttp.get<unknown>('/templates', { signal })
    return listEnvelope.parse(response.data).data.flatMap(item => {
      const template = toTemplateSummary(item)
      return template ? [template] : []
    })
  },
  async detail(templateId: number, signal?: AbortSignal): Promise<TemplateDetail> {
    const response = await publicHttp.get<unknown>(`/templates/${templateId}`, { signal })
    const { data } = detailEnvelope.parse(response.data)
    const template = toTemplateSummary(data)
    if (data.id !== templateId || !template) throw new Error('디자인을 찾을 수 없어요')
    const font = retiredReviewFontIds.has(data.defaultFontKey)
      ? 'cafe24-oneprettynight'
      : fontOptions.find(option => option.id === data.defaultFontKey)?.id ?? template.font
    const detail = { ...template, description: data.description, font }
    return { ...detail, sample: data.previewBody ? decodeTemplateSample(data.previewBody, detail) : null }
  },
}

export const templateListQuery = queryOptions({
  queryKey: ['templates'],
  queryFn: ({ signal }) => templatesApi.list(signal),
})

export function useTemplateDetail(code: string) {
  const list = useQuery(templateListQuery)
  const templateId = list.data?.find(template => template.id === code)?.templateId
  const detail = useQuery({
    queryKey: ['templates', 'detail', templateId],
    queryFn: templateId === undefined ? skipToken : ({ signal }) => templatesApi.detail(templateId, signal),
  })
  return {
    template: detail.data,
    isPending: list.isPending || (templateId !== undefined && detail.isPending),
    isError: list.isError || detail.isError,
    retry: list.isError ? list.refetch : detail.refetch,
  }
}
