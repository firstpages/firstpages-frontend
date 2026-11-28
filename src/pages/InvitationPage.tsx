import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { Heart } from 'lucide-react'
import { invitationsApi, publicInvitationKey } from '@/features/invitations/api'
import { LoadingPage } from './SystemPages'
import { InvitationRenderer } from '@/features/invitation/InvitationRenderer'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { templates } from '@/features/templates/catalog'
import { templateSurfaceStyle } from '@/features/invitation/template-presentation'
import { useInvitationPageBackground } from '@/hooks/use-invitation-page-background'

export default function InvitationPage() {
  const { publicId } = useParams()
  const lookup = useQuery({
    queryKey: publicInvitationKey(publicId),
    queryFn: () => invitationsApi.getPublic(publicId!),
    enabled: Boolean(publicId),
    staleTime: 0,
    retry: false,
  })
  const content = lookup.data?.content
  const template = templates.find(item => item.id === content?.templateId && item.version === content?.templateVersion) ?? templates[0]
  useInvitationPageBackground(content ? template.background : undefined)
  useEffect(() => {
    const oldTitle = document.title
    document.title = content ? `${content.groomName} · ${content.brideName}의 결혼식` : '청첩장 · 첫장'
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const oldContent = existing?.content
    const meta = existing || document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    if (!existing) document.head.appendChild(meta)
    return () => {
      document.title = oldTitle
      if (existing) existing.content = oldContent || ''
      else meta.remove()
    }
  }, [content])

  if (lookup.isLoading) return <LoadingPage />
  if (lookup.isError) return <main className="inv-unavailable"><h1>청첩장을 불러오지 못했어요</h1><button type="button" className="button secondary" onClick={() => void lookup.refetch()}>다시 시도</button></main>
  if (!content) return <main className="inv-unavailable"><span><Heart size={32} strokeWidth={1.4} /></span><h1>열람할 수 없는 청첩장이에요</h1><p>링크가 올바른지 확인해 주세요.<br />비공개 상태이거나 아직 준비 중일 수 있어요.</p></main>
  return <main className="inv-public-page invitation-paper" style={templateSurfaceStyle(template, content.font)}><InvitationRenderer key={publicId} content={content} mode="public" publicId={lookup.data?.publicId} /><ScrollFade className="page-scroll-fade" /></main>
}
