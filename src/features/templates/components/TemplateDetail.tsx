import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Check, Image, Pencil } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useStudio } from '@/app/store'
import { Button } from '@/components/ui/button'
import { BottomAction } from '@/components/ui/bottom-action'
import { Skeleton } from '@/components/ui/skeleton'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { invitationsApi } from '@/features/invitations/api'
import { moveInvitationToFront } from '@/features/invitations/list-cache'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { useTemplateDetail } from '../api'
import { CreateInvitationButton } from './CreateInvitationButton'
import { TemplateCover } from './TemplateCover'
import '../templates.css'

export function TemplateDetail({ templateId }: { templateId: string }) {
  const { template, isPending, isError, retry } = useTemplateDetail(templateId)
  const { user, notify } = useStudio()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const returnPath: unknown = location.state?.catalogPath
  const catalogPath = typeof returnPath === 'string' && (returnPath === '/' || returnPath.startsWith('/?') || returnPath === '/templates' || returnPath.startsWith('/templates?')) ? returnPath : user ? '/' : '/templates'
  const creating = useRef(false)
  const contentScroll = useRef<HTMLDivElement>(null)
  const setContentScroll = useScrollbarGutter(contentScroll)
  const [pending, setPending] = useState(false)
  useEffect(() => { contentScroll.current?.scrollTo({ top: 0, behavior: 'instant' }) }, [templateId])

  const header = <ScreenHeader
    className="template-detail-header"
    back={{ to: catalogPath, label: '디자인 목록으로 돌아가기' }}
    actions={template?.sample && <Link className="button ghost action-feedback" to={`/templates/${template.id}/sample`}>샘플 보기</Link>}
  />
  if (isPending) return <div className="template-detail-layout screen-frame">{header}<div className="template-detail page-content content-scroll-region" role="status">
    <span className="sr-only">디자인을 불러오고 있어요</span>
    <Skeleton className="detail-cover" />
  </div></div>
  if (isError || !template) return <div className="template-detail-layout screen-frame">{header}<div className="page-content empty-state content-scroll-region" tabIndex={0}>
    <h1>{isError ? '디자인을 불러오지 못했어요' : '디자인을 찾을 수 없어요'}</h1>
    {isError && <Button variant="secondary" onClick={() => void retry()}>다시 불러오기</Button>}
    <Link className="button secondary" to={catalogPath}>디자인 둘러보기</Link>
  </div></div>

  async function create() {
    if (!template || creating.current) return
    const loginPath = `/login?${new URLSearchParams({ next: `/templates/${template.id}`, template: template.id })}`
    if (user?.provider !== 'kakao') {
      navigate(loginPath)
      return
    }
    creating.current = true
    setPending(true)
    try {
      const invitation = await invitationsApi.create(template.templateId)
      await moveInvitationToFront(queryClient, user.id, {
        ...invitation,
        managementTitle: '',
        templateName: template.name,
        weddingDate: null,
        coverPhoto: null,
      })
      await navigate(`/editor/${invitation.id}`)
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) navigate(loginPath)
      else notify('청첩장을 만들지 못했어요', 'error')
    } finally {
      creating.current = false
      setPending(false)
    }
  }

  return <div className="template-detail-layout screen-frame">{header}<div ref={setContentScroll} className="template-detail page-content content-scroll-region" tabIndex={0}>
    <TemplateCover template={template} className="detail-cover" />
    <div className="detail-heading"><div><span className="catalog-kicker">{template.subtitle}</span><h1>{template.name}</h1></div></div>
    <p className="detail-description">{template.description}</p>
    <div className="template-tags detail-tags">{template.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
    <div className="detail-benefits"><div><Image size={24} strokeWidth={1.6} /><span>사진 없이도<br /><strong>아름답게</strong></span></div><div><Pencil size={24} strokeWidth={1.6} /><span>내용 수정은<br /><strong>언제든 편하게</strong></span></div><div><Check size={24} strokeWidth={1.6} /><span>두 사람의 이야기<br /><strong>한 장에 함께</strong></span></div></div>
    <div className="detail-tip"><strong>고른 디자인에 두 사람의 이야기를 담아요</strong><p>사진과 문구를 채우고, 글꼴도 원하는 분위기로 선택할 수 있어요.</p></div>
  </div><BottomAction targetRef={contentScroll}><CreateInvitationButton pending={pending} onClick={() => void create()} /><span className="sr-only" role="status">{pending ? '생성 중 …' : ''}</span></BottomAction></div>
}
