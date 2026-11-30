import { MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useStudio } from '@/app/store'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { getKakaoAuthUrl } from './api'
import { beginAuthIntent } from './flow'
import './auth.css'
import './welcome.css'

export function WelcomeScreen() {
  const [params] = useSearchParams()
  const { notify } = useStudio()
  const [pending, setPending] = useState(false)
  useEffect(() => {
    // Browser Back can restore this document with its pre-OAuth pending state.
    const resetPending = () => setPending(false)
    window.addEventListener('pageshow', resetPending)
    return () => window.removeEventListener('pageshow', resetPending)
  }, [])
  function startKakao() {
    if (pending) return
    const authUrl = getKakaoAuthUrl()
    if (!authUrl) { notify('카카오 로그인을 준비하고 있어요', 'info'); return }
    try { beginAuthIntent(params); setPending(true); window.location.assign(authUrl) }
    catch { setPending(false); notify('로그인을 다시 시도해 주세요', 'error') }
  }
  return <section className="welcome-page" aria-labelledby="welcome-title">
    <div className="welcome-story">
      <img className="welcome-illustration" src="/images/welcome-envelope.png" srcSet="/images/welcome-envelope-600.webp 1x" width={1254} height={1254} fetchPriority="high" alt="첫장 카드가 담긴 봉투" />
      <h1 id="welcome-title">우리의 첫장.</h1>
      <p className="welcome-subtitle">두 사람의 이야기를 담은 모바일 청첩장</p>
    </div>
    <div className="welcome-actions">
      <button type="button" className="button large kakao-login-button" onClick={startKakao} disabled={pending} aria-busy={pending || undefined}>
        {pending ? <LoadingSpinner /> : <MessageCircle size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />}
        {pending ? '로그인 중 ...' : '카카오로 시작하기'}
      </button>
      {params.get('error') === 'oauth2_failed' && <p className="auth-field-error" role="alert">카카오 로그인을 다시 시도해 주세요.</p>}
      <Link className="welcome-browse-link" to="/templates">비회원으로 둘러보기</Link>
    </div>
  </section>
}
