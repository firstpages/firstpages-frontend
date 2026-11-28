import { Link, useMatch, useRouteError } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import './system-pages.css'
export function NotFound() { return <div className="mobile-wrapper empty-state" style={{ minHeight: '100dvh', justifyContent: 'center' }}><h1>페이지를 찾을 수 없어요</h1><p>주소를 확인하거나 첫장으로 돌아가 주세요.</p><Link className="button primary" to="/templates">디자인 둘러보기</Link></div> }
export function RouteError() { const error = useRouteError(); return <div className="mobile-wrapper empty-state"><h1>화면을 불러오지 못했어요</h1><p>{error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.'}</p><button className="button primary" onClick={() => window.location.reload()}>다시 시도</button><Link className="text-button action-feedback" to="/">첫장으로 돌아가기</Link></div> }

export function LoadingPage() {
  const isInvitationList = useMatch('/invitations')
  if (isInvitationList) return <main className="mobile-wrapper page-loading" role="status">
    <span className="sr-only">청첩장을 불러오고 있어요</span>
  </main>

  return <main className="mobile-wrapper page-loading" role="status">
    <span className="sr-only">첫 장을 펼치고 있어요</span>
    <div className="page-loading-content" aria-hidden="true" aria-busy="true">
      {[0, 1, 2, 3, 4].map(index => <Skeleton key={index} sequence={index} className="page-loading-row" />)}
    </div>
  </main>
}
