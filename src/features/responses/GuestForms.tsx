import { useId, useRef, useState, type FormEvent } from 'react'
import { useStudio } from '@/app/store'
import { ModalPopup } from '@/components/ui/modal-popup'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { InvitationPhoto } from '@/features/invitation/InvitationPhoto'
import type { Photo } from '@/features/invitations/types'
import { guestbookApi, guestbookErrorCode, guestbookLimits } from './guestbook-api'
import './responses.css'

type PreviewMode = 'preview' | 'sample'

export function GuestbookSection({ mode, photo, publicId }: { mode: PreviewMode | 'public'; photo?: Photo | null; publicId?: string }) {
  const { notify } = useStudio()
  const formId = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const submitted = useRef(false)
  const isPublic = mode === 'public'
  const authorName = name.trim()
  const body = message.trim()
  const nameError = !authorName ? '이름을 입력해 주세요.' : authorName.length > guestbookLimits.name ? '이름은 20자 이내로 입력해 주세요.' : undefined
  const messageError = !body ? '축하 메시지를 입력해 주세요.' : body.length > guestbookLimits.message ? '메시지는 500자 이내로 입력해 주세요.' : undefined

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isPublic || !publicId || submitting.current || submitted.current) return
    setAttempted(true)
    if (nameError || messageError) return
    submitting.current = true
    setPending(true)
    try {
      await guestbookApi.create(publicId, { authorName, message: body })
      submitted.current = true
      setOpen(false)
      notify('축하 메시지를 남겼어요')
    } catch (error) {
      const code = guestbookErrorCode(error)
      const failure = code === 'GUESTBOOK_DISABLED' || code === 'INVITATION_NOT_FOUND' ? '지금은 메시지를 남길 수 없어요'
        : code === 'INVALID_INPUT' ? '이름과 메시지를 확인해 주세요' : '메시지를 남기지 못했어요'
      notify(failure, 'error')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return <section className="inv-section inv-guestbook">
    <p className="inv-eyebrow">따뜻한 마음을 담아</p><h2>축하의 한마디</h2>
    <p className="inv-prose">두 사람의 시작에 축하를 남겨주세요.</p>
    {(photo || !isPublic) && <div className="guestbook-photo"><InvitationPhoto photo={photo} alt="축하의 마음을 함께 나누는 두 사람의 사진" loading="lazy" placeholder={isPublic ? undefined : 'guestbook'} /></div>}
    <button className="button primary guest-response-launcher" type="button" onClick={() => setOpen(true)}>축하 메시지 남기기</button>
    <ModalPopup className="guest-response-modal guestbook-submit-modal" open={open} showCloseButton={!isPublic} onOpenChange={value => { if (!submitting.current) setOpen(value) }} onOpenChangeComplete={value => {
      if (!value && submitted.current) {
        submitted.current = false
        setName('')
        setMessage('')
        setAttempted(false)
      }
    }} title="축하 메시지 남기기" description="남겨주신 메시지는 신랑·신부만 볼 수 있어요." footer={isPublic
      ? <>
        <Button type="button" variant="secondary" disabled={pending} onClick={() => { if (!submitting.current) setOpen(false) }}>취소</Button>
        <Button type="submit" form={formId} size="lg" loadingLabel={pending ? '제출 중' : undefined}>제출하기</Button>
      </>
      : <Button type="button" size="lg" onClick={() => setOpen(false)}>확인했어요</Button>}>
      <form id={formId} className="guest-response-form" onSubmit={submit}>
        <TextField label="이름" value={name} onChange={setName} required disabled={pending} error={attempted ? nameError : undefined} maxLength={guestbookLimits.name} placeholder="성함을 입력해 주세요" />
        <TextField label="축하 메시지" value={message} onChange={setMessage} required disabled={pending} error={attempted ? messageError : undefined} multiline maxLength={guestbookLimits.message} placeholder="두 사람에게 따뜻한 마음을 전해 주세요" />
      </form>
    </ModalPopup>
  </section>
}
