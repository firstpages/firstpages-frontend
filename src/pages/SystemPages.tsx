import { Link, useRouteError } from 'react-router'
import { LoadingIndicator } from '@/components/ui/loading-spinner'
import './system-pages.css'
export function NotFound() { return <div className="mobile-wrapper empty-state"><h1>페이지를 찾을 수 없어요</h1><p>주소를 확인하거나 첫장으로 돌아가 주세요.</p><Link className="button primary" to="/templates">디자인 둘러보기</Link></div> }
export function RouteError() { const error = useRouteError(); return <div className="mobile-wrapper empty-state"><h1>화면을 불러오지 못했어요</h1><p>{error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.'}</p><button className="button primary" onClick={() => window.location.reload()}>다시 시도</button><Link className="text-button action-feedback" to="/">첫장으로 돌아가기</Link></div> }

export function LoadingPage() {
  return <main className="mobile-wrapper page-loading"><LoadingIndicator label="첫 장을 펼치고 있어요" /></main>
}
