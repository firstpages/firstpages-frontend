import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { authDestination, authIntentParams, authPath, finishAuthIntent, readAuthIntent } from './flow'
import { logoutSession, refreshAuthSession } from './session'
import './auth.css'

export function AuthPanel() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [intent] = useState(() => readAuthIntent(params))
  const continuation = authIntentParams(intent)
  const loginPath = authPath('/login', continuation)
  const [state, setState] = useState<'loading' | 'pending' | 'error'>('loading')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState(false)

  useEffect(() => {
    let cancelled = false
    void refreshAuthSession().then(session => {
      if (cancelled) return
      if (session.status === 'anonymous') { navigate(loginPath, { replace: true }); return }
      if (session.status === 'authenticated') {
        finishAuthIntent(intent)
        navigate(authDestination(intent), { replace: true })
        return
      }
      setState('pending')
    }).catch(() => { if (!cancelled) setState('error') })
    return () => { cancelled = true }
  }, [navigate, loginPath, intent])

  async function returnToLogin() {
    if (loggingOut) return
    setLoggingOut(true)
    setLogoutError(false)
    try {
      await logoutSession()
      navigate(loginPath, { replace: true })
    } catch {
      setLogoutError(true)
      setLoggingOut(false)
    }
  }

  return <section className="auth-page auth-callback page-content">
    {state === 'loading' && <><h1>가입 정보를 확인하고 있어요</h1><p className="auth-status" role="status">카카오 인증 결과를 확인하고 있어요.</p></>}
    {state === 'error' && <><h1>가입 정보를 확인하지 못했어요</h1><div className="auth-flow-error"><Link className="button primary large" to={authPath('/auth/callback', continuation)}>다시 확인하기</Link><Link className="button secondary large" to="/templates">디자인 둘러보기</Link></div></>}
    {state === 'pending' && <>
      <h1>프로필 설정을 준비하고 있어요</h1>
      <p className="auth-description">카카오 인증을 마쳤어요.<br />닉네임 설정이 열리면 가입을 계속할 수 있어요.</p>
      <div className="auth-flow-error"><Link className="button primary large" to="/templates">디자인 둘러보기</Link><button className="button secondary large" type="button" disabled={loggingOut} onClick={() => void returnToLogin()}>{loggingOut ? '로그아웃하고 있어요' : '로그아웃'}</button></div>
      {logoutError && <p className="auth-field-error" role="alert">로그아웃을 다시 시도해 주세요.</p>}
    </>}
  </section>
}
