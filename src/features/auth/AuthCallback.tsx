import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { authDestination, authIntentParams, authPath, finishAuthIntent, readAuthIntent } from './flow'
import { refreshAuthSession } from './session'
import './auth.css'

export function AuthCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [intent] = useState(() => readAuthIntent(params))
  const continuation = authIntentParams(intent)
  const onboardingPath = authPath('/auth/onboarding', continuation)
  const loginPath = authPath('/login', continuation)
  const oauthFailed = params.has('error')
  const [error, setError] = useState(() => oauthFailed ? '카카오 인증을 완료하지 못했어요. 다시 시작해 주세요.' : '')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (oauthFailed) return
    let cancelled = false
    void refreshAuthSession().then(session => {
      if (cancelled) return
      if (session.status === 'onboarding_required' || session.status === 'profile_required') { navigate(onboardingPath, { replace: true }); return }
      if (session.status !== 'authenticated') { setError('로그인이 만료됐거나 인증을 완료하지 못했어요. 카카오로 다시 시작해 주세요.'); return }
      finishAuthIntent(intent)
      navigate(authDestination(intent), { replace: true })
    }).catch(() => { if (!cancelled) setError('로그인 상태를 확인하지 못했어요. 잠시 후 다시 진행해 주세요.') })
    return () => { cancelled = true }
  }, [navigate, onboardingPath, oauthFailed, attempt, intent])
  return <section className="auth-page auth-callback page-content"><h1>{error ? '다시 시작해 주세요' : '첫 장을 펼치고 있어요'}</h1>{error ? <div className="auth-flow-error"><p role="alert">{error}</p>{!oauthFailed && <button type="button" className="button secondary large" onClick={() => { setError(''); setAttempt(value => value + 1) }}>로그인 상태 다시 확인</button>}<Link className="button primary large" to={loginPath}>카카오로 다시 시작하기</Link></div> : <p className="auth-status" role="status">카카오 인증 결과를 안전하게 확인하고 있어요.</p>}</section>
}
