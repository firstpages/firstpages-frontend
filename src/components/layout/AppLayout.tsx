import { useEffect, useRef } from 'react'
import { Link, Outlet, matchPath, useLocation } from 'react-router'
import { useStudio } from '@/app/store'
import { BrandSymbol } from '@/components/brand/BrandSymbol'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { accountPolicies } from '@/features/account/account-policies'
import { NavigationDrawer } from './NavigationDrawer'
import { ScreenHeader } from './ScreenHeader'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'

export default function AppLayout() {
  const { pathname, key: locationKey } = useLocation()
  const { user } = useStudio()
  const contentScroll = useRef<HTMLElement>(null)
  const isAuthScreen = pathname === '/login' || pathname.startsWith('/auth/') || (pathname === '/' && !user)
  const isGuestbookScreen = Boolean(matchPath('/invitations/:id/guestbook', pathname))
  const responseRoute = matchPath('/invitations/:id/responses/:responseId?', pathname)
  const isEditingResponse = Boolean(responseRoute?.params.responseId)
  const managementTitle = responseRoute ? (isEditingResponse ? '참석 응답 편집' : '참석 응답') : isGuestbookScreen ? '방명록' : null
  const isManagementScreen = managementTitle !== null
  const isTemplateDetailScreen = !!matchPath('/templates/:id', pathname)
  const policy = Object.values(accountPolicies).find(({ path }) => matchPath(path, pathname))
  const hasNavigation = !isAuthScreen && !isManagementScreen && !policy && !pathname.startsWith('/templates/')
  const hasContentScroll = hasNavigation || isAuthScreen || Boolean(policy)
  useScrollbarGutter(contentScroll, hasContentScroll)
  const homePath = !user || pathname === '/templates' ? '/templates' : '/'
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (hasContentScroll) contentScroll.current?.scrollTo({ top: 0, behavior: 'instant' })
    document.title = '첫장 — 두 사람의 시작을 담은 모바일 청첩장'
  }, [pathname, hasContentScroll])
  return <div className={`mobile-wrapper app-shell ${isAuthScreen ? 'auth-shell' : ''} ${hasContentScroll || isManagementScreen ? 'screen-frame' : ''}`}>
    <a className="skip-link" href="#main-content">본문으로 이동</a>
    {!isAuthScreen && !isTemplateDetailScreen && !isEditingResponse && (managementTitle ? <ScreenHeader title={managementTitle} align="center" back={{ to: '/invitations', label: '내 청첩장으로 돌아가기' }} /> : policy ? <ScreenHeader title={policy.title} align="center" back={{ to: '/account', label: '마이페이지로 돌아가기' }} /> : <header className="app-header"><Link to={user ? '/' : '/templates'} className="brand" aria-label="첫장 홈"><BrandSymbol /><span>첫장<span className="brand-dot">.</span></span></Link>{hasNavigation && <NavigationDrawer key={locationKey} homePath={homePath} />}</header>)}
    <main id="main-content" ref={contentScroll} className={hasContentScroll ? 'app-content-scroll' : isManagementScreen ? 'content-frame' : undefined} tabIndex={hasContentScroll ? 0 : undefined}><Outlet /></main>
    {hasContentScroll && <ScrollFade key={pathname} targetRef={contentScroll} className="page-scroll-fade" />}
  </div>
}
