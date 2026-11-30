import { useId, useRef, useState, type FormEvent } from 'react'
import { useStudio } from '@/app/store'
import { ModalPopup } from '@/components/ui/modal-popup'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import type { InvitationContent } from '@/features/invitations/types'
import { RsvpOptions, type RsvpOptionsValue } from './RsvpOptions'
import { rsvpApi, rsvpErrorCode } from './rsvp-api'
import './responses.css'

const errors: Record<string, string> = {
  RSVP_ALREADY_SUBMITTED: '이미 제출된 참석 응답이 있어요.',
  RSVP_DISABLED: '지금은 참석 응답을 받지 않아요',
  INVITATION_NOT_FOUND: '공개 청첩장을 찾을 수 없어요',
  INVALID_INPUT: '입력한 내용을 확인해 주세요',
  RSVP_INVALID_COUNTS: '동반 인원과 식사 인원을 확인해 주세요',
}

const initialOptions: RsvpOptionsValue = { attendance: 'attending', side: 'GROOM', companions: 0, meals: 1 }

export function RsvpSection({ content, mode, publicId }: {
  content: InvitationContent
  mode: 'preview' | 'sample' | 'public'
  publicId?: string
}) {
  const { notify } = useStudio()
  const formId = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [options, setOptions] = useState(initialOptions)
  const [attempted, setAttempted] = useState(false)
  const [failure, setFailure] = useState('')
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const submitted = useRef(false)
  const isPublic = mode === 'public'
  const attending = options.attendance === 'attending'
  const guestName = name.trim()
  const nameError = !guestName || guestName.length > 20 ? '이름을 1~20자로 입력해 주세요.' : undefined
  const phoneError = !/^\d{4}$/.test(phone) ? '숫자 네 자리를 입력해 주세요.' : undefined

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isPublic || !publicId || submitting.current || submitted.current) return
    setAttempted(true)
    setFailure('')
    if (nameError || phoneError) return
    submitting.current = true
    setPending(true)
    const guest = { guestName, guestSide: options.side, phoneLastFour: phone }
    try {
      await rsvpApi.create(publicId, attending ? { ...guest, attending: true, companionCount: options.companions, mealCount: options.meals } : { ...guest, attending: false })
      submitted.current = true
      setOpen(false)
      notify('참석 응답을 제출했어요')
    } catch (error) {
      const code = rsvpErrorCode(error)
      setFailure(code && Object.hasOwn(errors, code) ? errors[code] : '참석 응답을 제출하지 못했어요')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return <section className="inv-section inv-rsvp">
    <p className="inv-eyebrow">함께하는 기쁨</p>
    <h2>{content.rsvp.title.trim() || '참석 여부를 알려주세요'}</h2>
    <p className="inv-prose">{content.rsvp.description.trim() || '소중한 발걸음을 기다려요.'}</p>
    <Button className="guest-response-launcher" type="button" onClick={() => setOpen(true)}>참석 여부 알려주기</Button>
    <ModalPopup className="guest-response-modal rsvp-submit-modal" open={open} showCloseButton={!isPublic}
      onOpenChange={value => { if (!submitting.current) setOpen(value) }}
      onOpenChangeComplete={value => {
        if (value || !submitted.current) return
        submitted.current = false
        setName('')
        setPhone('')
        setOptions(initialOptions)
        setAttempted(false)
      }}
      title="참석 여부 알려주기" footer={isPublic
        ? <>
          <Button type="button" variant="secondary" disabled={pending} onClick={() => { if (!submitting.current) setOpen(false) }}>취소</Button>
          <Button type="submit" form={formId} size="lg" loadingLabel={pending ? '제출 중' : undefined}>제출하기</Button>
        </>
        : <Button type="button" size="lg" onClick={() => setOpen(false)}>확인했어요</Button>}>
      <form id={formId} className="guest-response-form" onSubmit={submit}>
        <TextField label="이름" value={name} onChange={setName} maxLength={20} required disabled={pending} error={attempted ? nameError : undefined} placeholder="성함을 입력해 주세요" />
        <div className="rsvp-phone-field">
          <TextField label="전화번호 뒤 4자리" value={phone} onChange={setPhone} inputMode="numeric" maxLength={4} showCount={false}
            required disabled={pending} aria-describedby={`${formId}-phone-note`} error={attempted ? phoneError : undefined} />
          <p id={`${formId}-phone-note`} className="guest-response-note">중복 응답을 방지하기 위해 확인해요.</p>
        </div>
        <RsvpOptions value={options} onChange={setOptions} disabled={pending} />
        {failure && <p className="guest-response-error" role="alert">{failure}</p>}
      </form>
    </ModalPopup>
  </section>
}
