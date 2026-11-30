import { useRef, useState } from 'react'
import { isAxiosError } from 'axios'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { refreshAuthSession, withdrawSession } from '@/features/auth/session'
import { requestCsrfToken } from '@/lib/http'
import { useStudio } from '@/app/store'
import { Button } from '@/components/ui/button'
import { ModalPopup } from '@/components/ui/modal-popup'
import { AccountPrompt } from '@/features/account/AccountPrompt'
import { accountPolicies } from '@/features/account/account-policies'
import '@/features/account/account.css'

export default function AccountWithdrawalPage() {
  const { user, notify } = useStudio()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const working = useRef(false)
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [open, setOpen] = useState(false)
  const { path, title } = accountPolicies.withdrawal

  if (!user) return <div className="page-content">
    <AccountPrompt next={path} title="로그인이 필요해요" description="회원탈퇴 안내는 로그인한 뒤 확인할 수 있어요." />
  </div>

  function leaveAccount(message: string, kind: 'success' | 'error') {
    queryClient.clear()
    navigate('/', { replace: true })
    notify(message, kind)
  }

  async function confirmWithdrawal() {
    if (working.current) return
    working.current = true
    setPending(true)
    setErrorMessage('')
    try {
      const result = await withdrawSession()
      leaveAccount(result === 'withdrawn' ? '회원탈퇴가 완료됐어요' : '이미 탈퇴한 계정이에요', 'success')
    } catch (error) {
      const response = isAxiosError<{ code?: string }>(error) ? error.response : undefined
      if (response?.status === 503 && response.data?.code === 'KAKAO_UNLINK_FAILED') {
        setErrorMessage('카카오 연결을 해제하지 못했습니다. 잠시 후 다시 시도해 주세요.')
      } else if (response?.status === 403) {
        await requestCsrfToken().catch(() => {})
        setErrorMessage('보안 정보를 다시 확인했어요. 회원탈퇴를 다시 시도해 주세요.')
      } else if (response?.status === 401 || !response) {
        const session = await refreshAuthSession().catch(() => null)
        if (session?.status === 'anonymous') {
          leaveAccount('로그인 상태를 확인해 주세요', 'error')
        } else {
          setErrorMessage('탈퇴 결과를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
        }
      } else {
        setErrorMessage('회원탈퇴를 완료하지 못했어요. 잠시 후 다시 시도해 주세요.')
      }
    } finally {
      working.current = false
      setPending(false)
    }
  }

  return <article className="account-policy-page account-terms page-content">
    <section className="account-terms-article account-withdrawal-notice">
      <h1>탈퇴하기 전에 확인해 주세요</h1>
      <ul className="account-withdrawal-details">
        <li>탈퇴하면 카카오 계정과 첫장의 연동이 해제돼요.</li>
        <li>첫장에 저장한 청첩장 작성본과 공개본, 업로드한 사진, 축하 메시지와 참석 응답이 삭제돼요. 삭제된 데이터는 복구할 수 없어요.</li>
        <li>공유한 링크와 QR 코드로 청첩장을 열 수 없어요.</li>
        <li>필요한 사진, 축하 메시지와 참석 응답은 탈퇴 전에 확인해 주세요.</li>
      </ul>
    </section>
    <Button type="button" className="account-withdrawal-action" variant="destructive" aria-haspopup="dialog" onClick={() => { setErrorMessage(''); setOpen(true) }}>{title}</Button>
    <ModalPopup
      open={open}
      onOpenChange={value => { if (!working.current) setOpen(value) }}
      title="회원탈퇴할까요?"
      description={'탈퇴하면 청첩장과 저장된 데이터가 삭제돼요.\n삭제된 데이터는 복구할 수 없어요.'}
      footer={<div className="account-confirm-actions">
        <Button type="button" variant="secondary" disabled={pending} onClick={() => setOpen(false)}>취소</Button>
        <Button type="button" variant="destructive" loadingLabel={pending ? '탈퇴 중' : undefined} onClick={() => void confirmWithdrawal()}>{title}</Button>
      </div>}
    >
      {errorMessage && <p className="account-withdrawal-error" role="alert">{errorMessage}</p>}
    </ModalPopup>
  </article>
}
