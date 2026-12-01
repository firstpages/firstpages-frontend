import { Link, useParams } from 'react-router'
import { InvitationRenderer } from '@/features/invitation/InvitationRenderer'
import { Button } from '@/components/ui/button'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { templateSurfaceStyle } from '@/features/invitation/template-presentation'
import { useInvitationPageBackground } from '@/hooks/use-invitation-page-background'
import { useTemplateDetail } from '@/features/templates/api'
import { LoadingPage } from './SystemPages'
import '@/features/templates/templates.css'

export default function TemplateSamplePage() {
  const { id = '' } = useParams()
  const { template, isPending, isError, retry } = useTemplateDetail(id)
  useInvitationPageBackground(template?.background)
  if (isPending) return <LoadingPage />
  if (isError || !template?.sample) return <div className="mobile-wrapper page-content empty-state">
    <h1>{isError ? '샘플을 불러오지 못했어요' : '샘플을 찾을 수 없어요'}</h1>
    {isError && <Button variant="secondary" onClick={() => void retry()}>다시 불러오기</Button>}
    <Link className="button secondary" to="/templates">디자인 둘러보기</Link>
  </div>
  return <div className="template-sample-page invitation-paper" style={templateSurfaceStyle(template, template.sample.font)}>
    <ScreenHeader className="template-sample-header" title={template.name} align="center" back={{ to: `/templates/${id}`, label: '디자인 상세로 돌아가기' }} />
    <InvitationRenderer content={template.sample} mode="sample" />
    <ScrollFade className="page-scroll-fade" />
  </div>
}
