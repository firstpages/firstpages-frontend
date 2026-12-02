import { createBrowserRouter, matchPath, redirect, type LoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import AppLayout from '@/components/layout/AppLayout'
import { LoadingPage, NotFound, RouteError } from '@/pages/SystemPages'
import { authPath } from '@/features/auth/flow'
import { refreshAuthSession } from '@/features/auth/session'

function isMemberTab(pathname: string) {
  return Boolean(matchPath('/invitations', pathname) || matchPath('/account', pathname))
}

async function restoreSession({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url)
  if (url.pathname.startsWith('/auth/')) return null
  const publicBrowse = url.pathname.startsWith('/templates') || url.pathname === '/account/terms' || url.pathname === '/account/privacy'
  const memberTab = isMemberTab(url.pathname)
  const privateScreen = memberTab || url.pathname.startsWith('/editor/') || url.pathname.startsWith('/invitations') || url.pathname === '/account/withdraw'
  const session = await refreshAuthSession().catch(error => {
    if (privateScreen) throw error
    return null
  })
  if (!session) return null
  if (memberTab && session.status === 'anonymous') {
    const params = new URLSearchParams({ next: url.pathname + url.search })
    return redirect(authPath('/login', params))
  }
  if (!publicBrowse && (session.status === 'onboarding_required' || session.status === 'profile_required')) {
    const params = new URLSearchParams(url.searchParams)
    if (privateScreen) {
      params.set('next', url.pathname + url.search)
    }
    return redirect(authPath('/auth/onboarding', params))
  }
  if (url.pathname === '/login' && session.status === 'authenticated') return redirect(authPath('/auth/callback', url.searchParams))
  return null
}

function shouldRevalidateSession({ currentUrl, nextUrl, formMethod, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  if (currentUrl.pathname !== nextUrl.pathname && isMemberTab(nextUrl.pathname)) return true
  const sameCatalog = currentUrl.pathname === nextUrl.pathname && (currentUrl.pathname === '/' || currentUrl.pathname === '/templates')
  if (!sameCatalog || formMethod || currentUrl.searchParams.get('style') === nextUrl.searchParams.get('style')) {
    return defaultShouldRevalidate
  }

  const currentParams = new URLSearchParams(currentUrl.search)
  const nextParams = new URLSearchParams(nextUrl.search)
  currentParams.delete('style')
  nextParams.delete('style')
  currentParams.sort()
  nextParams.sort()
  return currentParams.toString() === nextParams.toString() ? false : defaultShouldRevalidate
}

export const router = createBrowserRouter([
  ...(import.meta.env.DEV ? [
    { path: '/dev/loading', Component: LoadingPage },
    { path: '/dev/button-interaction', lazy: async () => ({ Component: (await import('@/pages/ButtonInteractionPreviewPage')).default }) },
    { path: '/dev/create-invitation-button', lazy: async () => ({ Component: (await import('@/pages/CreateInvitationButtonPreviewPage')).default }) },
  ] : []),
  { element: <AppLayout />, loader: restoreSession, shouldRevalidate: shouldRevalidateSession, hydrateFallbackElement: <LoadingPage />, errorElement: <RouteError />, children: [
    { path: '/', lazy: async () => ({ Component: (await import('@/pages/HomePage')).default }) },
    { path: '/templates', lazy: async () => ({ Component: (await import('@/pages/TemplatesPage')).default }) },
    { path: '/templates/:id', lazy: async () => ({ Component: (await import('@/pages/TemplatePage')).default }) },
    { path: '/login', lazy: async () => ({ Component: (await import('@/pages/AuthPage')).default }) },
    { path: '/auth/callback', lazy: async () => ({ Component: (await import('@/features/auth/AuthCallback')).AuthCallback }) },
    { path: '/auth/onboarding', lazy: async () => ({ Component: (await import('@/features/auth/AuthPanel')).AuthPanel }) },
    { path: '/invitations', lazy: async () => ({ Component: (await import('@/pages/DashboardPage')).default }) },
    { path: '/account', lazy: async () => ({ Component: (await import('@/pages/AccountPage')).default }) },
    { path: '/account/terms', lazy: async () => ({ Component: (await import('@/pages/AccountPolicyPages')).TermsPage }) },
    { path: '/account/withdraw', lazy: async () => ({ Component: (await import('@/pages/AccountWithdrawalPage')).default }) },
    { path: '/account/privacy', lazy: async () => ({ Component: (await import('@/pages/AccountPolicyPages')).PrivacyPage }) },
    { path: '/invitations/:id/responses/:responseId?', lazy: async () => ({ Component: (await import('@/pages/ResponsePage')).default }) },
    { path: '/invitations/:id/guestbook', lazy: async () => ({ Component: (await import('@/pages/GuestbookPage')).default }) },
    { path: '/invitations/:id/manage', lazy: async () => ({ Component: (await import('@/pages/ManagePage')).default }) },
  ] },
  { path: '/templates/:id/sample', hydrateFallbackElement: <LoadingPage />, lazy: async () => ({ Component: (await import('@/pages/TemplateSamplePage')).default }), errorElement: <RouteError /> },
  { path: '/editor/:id', loader: restoreSession, hydrateFallbackElement: <LoadingPage />, lazy: async () => ({ Component: (await import('@/pages/EditorPage')).default }), errorElement: <RouteError /> },
  { path: '/i/:publicId', hydrateFallbackElement: <LoadingPage />, lazy: async () => ({ Component: (await import('@/pages/InvitationPage')).default }), errorElement: <RouteError /> },
  { path: '*', element: <NotFound /> },
])
