import { INTERVIEW_TITLE } from '@/features/invitations/interview'
import { MAX_GALLERY_PHOTOS } from '@/features/invitations/photo-limits'
import type { Dispatch, SetStateAction } from 'react'
import { ArrowDown, ArrowUp, ChevronRight, Search, Type } from 'lucide-react'
import { BrandSymbol } from '@/components/brand/BrandSymbol'
import { Button } from '@/components/ui/button'
import type { Account, Contact, InvitationContent, InvitationPhotoKind, InterviewItem } from '@/features/invitations/types'
import { getFontOption } from '@/features/templates/fonts'
import { WeddingDateTimePicker } from './WeddingDateTimePicker'
import { AddButton, EditorDeleteButton, Field, FormGroup, RequiredNotice, SectionHeading, ToggleRow } from './EditorFields'
import { newId, type SectionId } from './editor-data'
import { editorPlaceholders, getAccountPlaceholders, getParentPlaceholders } from './editor-placeholders'
import type { EditorFieldErrors } from './editor-field-validation'
import { EditorGallery } from './EditorGallery'
import { PhotoCard, PhotoUploadButton } from './EditorPhotoCard'

type Props = {
  section: SectionId
  content: InvitationContent
  setContent: Dispatch<SetStateAction<InvitationContent>>
  onPhotoUpload: (kind: InvitationPhotoKind) => void
  onPhotoAction: (id: string) => void
  onPhotoDelete: (kind: InvitationPhotoKind, id: string) => void
  onVenueSearch: () => void
  onFont: () => void
  fieldErrors: EditorFieldErrors
  onFieldBlur: (path: string) => void
}

export function EditorForms({ section, content: c, setContent, onPhotoUpload, onPhotoAction, onPhotoDelete, onVenueSearch, onFont, fieldErrors, onFieldBlur }: Props) {
  const field = (path: string) => ({ error: fieldErrors[path], onBlur: () => onFieldBlur(path) })
  const set = <K extends keyof InvitationContent>(key: K, value: InvitationContent[K]) => setContent(previous => ({ ...previous, [key]: value }))
  const greetingStarted = Boolean(c.greeting.title.trim() || c.greeting.body.trim())
  const updateGreeting = (patch: Partial<Pick<InvitationContent['greeting'], 'title' | 'body'>>) => setContent(previous => {
    const greeting = { ...previous.greeting, ...patch }
    return { ...previous, greeting: { ...greeting, enabled: Boolean(greeting.title.trim() || greeting.body.trim()) } }
  })
  const updateTransport = (key: 'transit' | 'parking' | 'shuttle', value: string) => setContent(previous => {
    const transport = { ...previous.transport, [key]: value }
    return { ...previous, transport: { ...transport, enabled: Boolean(transport.transit.trim() || transport.parking.trim() || transport.shuttle.trim()) } }
  })
  const changeNotices = (update: (notices: InvitationContent['notices']) => InvitationContent['notices']) => setContent(previous => {
    const notices = update(previous.notices)
    return { ...previous, notices, noticesEnabled: notices.length > 0 }
  })
  const reorderGallery = (activeId: string, overId: string) => setContent(previous => {
    const from = previous.gallery.findIndex(photo => photo.id === activeId)
    const to = previous.gallery.findIndex(photo => photo.id === overId)
    if (from < 0 || to < 0 || from === to) return previous
    const gallery = [...previous.gallery]
    gallery.splice(to, 0, ...gallery.splice(from, 1))
    return { ...previous, gallery }
  })
  const updateParent = (id: string, patch: Partial<Contact>) => setContent(previous => ({ ...previous, parents: previous.parents.map(parent => parent.id === id ? { ...parent, ...patch } : parent) }))
  const changeParents = (update: (parents: Contact[]) => Contact[]) => setContent(previous => {
    const parents = update(previous.parents)
    return { ...previous, parents, parentsEnabled: parents.length > 0 }
  })
  const changeAccounts = (update: (accounts: Account[]) => Account[]) => setContent(previous => {
    const accounts = update(previous.accounts)
    return { ...previous, accounts, accountsEnabled: accounts.length > 0 }
  })
  const updateAccount = (id: string, patch: Partial<Account>) => changeAccounts(accounts => accounts.map(account => account.id === id ? { ...account, ...patch } : account))
  const updateInterview = (id: string, patch: Partial<InterviewItem>) => setContent(previous => ({ ...previous, interview: { ...previous.interview, enabled: previous.interview.items.length > 0, title: INTERVIEW_TITLE, items: previous.interview.items.map(item => item.id === id ? { ...item, ...patch } : item) } }))
  const moveInterview = (index: number, direction: number) => setContent(previous => {
    const items = [...previous.interview.items]
    const target = index + direction
    if (target < 0 || target >= items.length) return previous
    ;[items[index], items[target]] = [items[target], items[index]]
    return { ...previous, interview: { ...previous.interview, items } }
  })

  if (section === 'basic') return <>
    <SectionHeading title="두 사람을 소개해 주세요" description="저장한 뒤 내 청첩장에서 공개할 수 있어요." />
    <FormGroup><Field {...field('managementTitle')} id="invitation-management-title" label="관리용 제목" value={c.managementTitle} onChange={value => set('managementTitle', value)} maxLength={50} placeholder={editorPlaceholders.managementTitle} aria-describedby="invitation-management-title-hint" /><p id="invitation-management-title-hint" className="editor-field-hint">비워두면 내 청첩장에서 ‘임시 제목’으로 보여요.</p></FormGroup>
    <FormGroup title="결혼하는 두 사람"><div className="editor-two-columns"><Field {...field('groomName')} label="신랑 이름" value={c.groomName} onChange={value => set('groomName', value)} maxLength={30} required placeholder={editorPlaceholders.groomName} /><Field {...field('brideName')} label="신부 이름" value={c.brideName} onChange={value => set('brideName', value)} maxLength={30} required placeholder={editorPlaceholders.brideName} /></div></FormGroup>
    <FormGroup title="함께할 날"><WeddingDateTimePicker date={c.date} time={c.time} dateError={fieldErrors.date} timeError={fieldErrors.time} onDateBlur={() => onFieldBlur('date')} onTimeBlur={() => onFieldBlur('time')} onChange={(date, time) => setContent(previous => ({ ...previous, date, time }))} />{c.date && c.date < new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date()) && <p className="editor-warning">지난 날짜를 선택했어요. 날짜가 맞는지 한 번 확인해 주세요.</p>}<p className="editor-field-hint">날짜와 시간은 한국 시간 기준으로 보여요.</p></FormGroup>
  </>

  if (section === 'photos') return <>
    <SectionHeading title="초대의 마음을 담아요" description="사진이 없어도 아름답게 완성돼요. 두 사람다운 사진과 문구를 골라 주세요." />
    <FormGroup title="대표 사진" description="청첩장의 첫 화면에 담길 사진이에요.">
      {c.heroPhoto ? <PhotoCard photo={c.heroPhoto} hero onClick={() => onPhotoAction(c.heroPhoto!.id)} onDelete={() => onPhotoDelete('hero', c.heroPhoto!.id)} /> : <PhotoUploadButton kind="hero" onClick={() => onPhotoUpload('hero')} />}
      <p className="editor-field-hint">저장하기를 누르면 선택한 사진을 업로드해요.</p>
    </FormGroup>
    <FormGroup title="인사말" description="소중한 분들에게 전하는 초대의 마음을 담아요.">
      <Field {...field('greeting.title')} label="인사말 제목" required={greetingStarted} value={c.greeting.title} maxLength={50} onChange={title => updateGreeting({ title })} placeholder={editorPlaceholders.greetingTitle} />
      <Field {...field('greeting.body')} label="인사말" required={greetingStarted} value={c.greeting.body} maxLength={1000} multiline onChange={body => updateGreeting({ body })} placeholder={editorPlaceholders.greetingBody} />
    </FormGroup>
    <FormGroup title="갤러리" description={`함께한 순간을 최대 ${MAX_GALLERY_PHOTOS}장까지 담아요. (${c.gallery.length}/${MAX_GALLERY_PHOTOS})`}>
      <RequiredNotice enabled error={fieldErrors.gallery} />
      <EditorGallery photos={c.gallery} onReorder={reorderGallery} onPhotoAction={onPhotoAction} onPhotoDelete={id => onPhotoDelete('gallery', id)}>
        {c.gallery.length < MAX_GALLERY_PHOTOS && <PhotoUploadButton kind="gallery" onClick={() => onPhotoUpload('gallery')} />}
      </EditorGallery>
    </FormGroup>
  </>

  if (section === 'venue') return <>
    <SectionHeading title="어디에서 만날까요" description="정확한 장소를 선택하면 하객이 편하게 찾아올 수 있어요." />
    <FormGroup title="예식장"><Button variant="secondary" className="editor-search-button" onClick={onVenueSearch}><Search size={20} />예식장 검색<ChevronRight size={20} /></Button><Field {...field('venueName')} label="예식장 이름" value={c.venueName} maxLength={100} required onChange={value => setContent(previous => ({ ...previous, venueName: value, locationConfirmed: false, placeId: '' }))} placeholder={editorPlaceholders.venueName} /><Field {...field('address')} label="주소" value={c.address} maxLength={200} required onChange={value => setContent(previous => ({ ...previous, address: value, locationConfirmed: false, lat: null, lng: null, placeId: '' }))} placeholder={editorPlaceholders.address} /><Field {...field('hall')} label="홀·층" value={c.hall} maxLength={100} onChange={value => set('hall', value)} placeholder={editorPlaceholders.hall} /></FormGroup>
    <FormGroup title="교통 안내" description="입력한 교통 안내만 청첩장에 표시돼요.">
      {([{ key: 'transit', label: '대중교통' }, { key: 'parking', label: '주차' }, { key: 'shuttle', label: '셔틀' }] as const).map(({ key, label }) =>
        <Field key={key} {...field(`transport.${key}`)} label={label} value={c.transport[key]} multiline maxLength={1000} onChange={value => updateTransport(key, value)} placeholder={editorPlaceholders[key]} />
      )}
    </FormGroup>
    <FormGroup title="추가 안내" description="식사, 화환 등 필요한 내용을 전해요.">
      <RequiredNotice enabled error={fieldErrors.notices} />
      {c.notices.map((notice, index) => <div key={notice.id} className="editor-item-card">
        <div className="editor-item-heading">
          <h3 className="editor-subgroup-title">안내 {index + 1}</h3>
          <EditorDeleteButton onClick={() => changeNotices(items => items.filter(item => item.id !== notice.id))} label={`안내 ${index + 1} 삭제`} />
        </div>
        <Field {...field(`notices.${notice.id}.title`)} label="제목" required value={notice.title} maxLength={50} onChange={title => changeNotices(items => items.map(item => item.id === notice.id ? { ...item, title } : item))} placeholder={editorPlaceholders.noticeTitle} />
        <Field {...field(`notices.${notice.id}.body`)} label="내용" required value={notice.body} multiline maxLength={1000} onChange={body => changeNotices(items => items.map(item => item.id === notice.id ? { ...item, body } : item))} placeholder={editorPlaceholders.noticeBody} />
      </div>)}
      <AddButton disabled={c.notices.length >= 3} onClick={() => {
        const notice = { id: newId(), title: '', body: '' }
        changeNotices(items => [...items, notice])
      }}>추가 안내 ({c.notices.length}/3)</AddButton>
    </FormGroup>
  </>

  if (section === 'contacts') return <>
    <SectionHeading title="함께 초대하는 가족" description="필요한 분만 담아도 괜찮아요. 함께 초대할 가족과 연락처를 담아요." />
    <FormGroup title="두 사람의 연락처" description="입력한 번호로 하객이 전화할 수 있어요.">
      {(['groom', 'bride'] as const).map(side => {
        const contact = c.contacts.find(item => item.side === side)
        const relation = side === 'groom' ? '신랑' : '신부'
        const name = side === 'groom' ? c.groomName : c.brideName
        const updatePhone = (phone: string) => {
          const id = contact?.id ?? newId()
          setContent(previous => {
            const contacts = previous.contacts
              .filter(item => item.side !== side)
              .map(item => previous.contactsEnabled ? item : { ...item, public: false })
            if (phone.trim()) contacts.push({ id, side, relation, name, phone, public: true })
            return { ...previous, contacts, contactsEnabled: contacts.some(item => item.public && item.phone.trim()) }
          })
        }
        return <div className="editor-contact-simple" key={side}>
          <h3 className="editor-subgroup-title">{relation} {name}</h3>
          <Field {...field(`contacts.${side}.phone`)} label="전화번호" type="tel" value={contact?.phone || ''} maxLength={20} onChange={updatePhone} placeholder={editorPlaceholders.phone} />
        </div>
      })}
    </FormGroup>
    <FormGroup title="혼주 정보" description={<>각 측 최대 두 분까지 소개할 수 있어요.<br /><span id="editor-parent-phone-hint">전화번호를 입력하지 않을 경우 공개되지 않아요.</span></>}>
      <RequiredNotice enabled error={fieldErrors.parents} />
      {(['groom', 'bride'] as const).map(side => {
        const sideLabel = side === 'groom' ? '신랑' : '신부'
        const parents = c.parents.filter(parent => parent.side === side)
        return <div className="editor-side-group" key={side}>
          {parents.length === 0 && <h3 className="editor-subgroup-title">{sideLabel} 측 혼주</h3>}
          {parents.map((parent, index) => {
            const { relation: relationExample, name: nameExample } = getParentPlaceholders(side, index)
            const path = `parents.${parent.id}`
            const title = `${sideLabel} 측 혼주${index + 1}`
            return <div className="editor-item-card" key={parent.id}>
              <div className="editor-item-heading">
                <h3 className="editor-subgroup-title">{title}</h3>
                <EditorDeleteButton label={`${title} 삭제`} onClick={() => changeParents(items => items.filter(item => item.id !== parent.id))} />
              </div>
              <div className="editor-two-columns">
                <Field {...field(`${path}.relation`)} label="관계" required value={parent.relation} maxLength={20} onChange={relation => updateParent(parent.id, { relation })} placeholder={relationExample} />
                <Field {...field(`${path}.name`)} label="이름" required value={parent.name} maxLength={30} onChange={name => updateParent(parent.id, { name })} placeholder={nameExample} />
              </div>
              <Field {...field(`${path}.phone`)} label="전화번호 (선택)" type="tel" value={parent.phone} maxLength={20} onChange={phone => updateParent(parent.id, { phone, public: Boolean(phone.trim()) })} placeholder={editorPlaceholders.phone} aria-describedby="editor-parent-phone-hint" />
            </div>
          })}
          <AddButton disabled={parents.length >= 2} onClick={() => {
            const parent: Contact = { id: newId(), side, relation: '', name: '', phone: '', public: false }
            changeParents(items => [...items, parent])
          }}>{sideLabel} 측 혼주 추가</AddButton>
        </div>
      })}
    </FormGroup>
  </>

  if (section === 'accounts') return <>
    <SectionHeading title="마음을 전하는 방법" description="원하는 경우에만 계좌를 공개해요. 각 측 최대 3개까지 추가할 수 있어요." />
    <FormGroup title="축의금 계좌" description={<>계좌번호 형식만 확인해요.<br />실제 계좌와 예금주가 맞는지 직접 확인해 주세요.</>}>
      <RequiredNotice enabled error={fieldErrors.accounts} />
      {(['groom', 'bride'] as const).map(side => {
        const sideLabel = side === 'groom' ? '신랑' : '신부'
        const accounts = c.accounts.filter(account => account.side === side)
        const examples = getAccountPlaceholders(side)
        return <div className="editor-side-group" key={side}>
          {accounts.length === 0 && <h3 className="editor-subgroup-title">{sideLabel} 측 계좌</h3>}
          {accounts.map((account, index) => {
            const path = `accounts.${account.id}`
            const title = `${sideLabel} 측 계좌${index + 1}`
            return <div className="editor-item-card" key={account.id}>
              <div className="editor-item-heading">
                <h3 className="editor-subgroup-title">{title}</h3>
                <EditorDeleteButton label={`${title} 삭제`} onClick={() => changeAccounts(items => items.filter(item => item.id !== account.id))} />
              </div>
              <div className="editor-two-columns">
                <Field {...field(`${path}.relation`)} label="관계" required value={account.relation} maxLength={20} onChange={relation => updateAccount(account.id, { relation })} placeholder={examples.relation} />
                <Field {...field(`${path}.bank`)} label="은행" required value={account.bank} maxLength={30} onChange={bank => updateAccount(account.id, { bank })} placeholder={examples.bank} />
              </div>
              <Field {...field(`${path}.number`)} label="계좌번호" required value={account.number} maxLength={40} onChange={number => updateAccount(account.id, { number })} placeholder={examples.number} />
              <Field {...field(`${path}.holder`)} label="예금주" required value={account.holder} maxLength={30} onChange={holder => updateAccount(account.id, { holder })} placeholder={examples.holder} />
            </div>
          })}
          <AddButton disabled={accounts.length >= 3} onClick={() => {
            const account: Account = { id: newId(), side, relation: '', bank: '', number: '', holder: '' }
            changeAccounts(items => [...items, account])
          }}>{sideLabel} 측 계좌 추가</AddButton>
        </div>
      })}
    </FormGroup>
  </>

  if (section === 'interview') return <>
    <SectionHeading title="두 사람만의 이야기" description="질문과 답변을 직접 써 내려가요." />
    <FormGroup title={`Q&A (${c.interview.items.length}/10)`} description="공개할 질문에는 두 사람의 답변이 필요해요.">
      <RequiredNotice enabled error={fieldErrors['interview.items']} />
      {c.interview.items.map((item, index) => {
        const path = `interview.items.${item.id}`
        return <div className="editor-item-card editor-interview-card" key={item.id}>
          <div className="editor-item-heading">
            <h3 className="editor-subgroup-title">질문 {index + 1}</h3>
            <div className="editor-item-actions">
              <Button variant="ghost" size="icon" className="icon-button icon-button-small-icon" disabled={index === 0} onClick={() => moveInterview(index, -1)} aria-label={`질문 ${index + 1} 위로 이동`}><ArrowUp size={20} /></Button>
              <Button variant="ghost" size="icon" className="icon-button icon-button-small-icon" disabled={index === c.interview.items.length - 1} onClick={() => moveInterview(index, 1)} aria-label={`질문 ${index + 1} 아래로 이동`}><ArrowDown size={20} /></Button>
              <EditorDeleteButton label={`질문 ${index + 1} 삭제`} onClick={() => setContent(previous => {
                const items = previous.interview.items.filter(question => question.id !== item.id)
                return { ...previous, interview: { ...previous.interview, enabled: previous.interview.enabled && items.length > 0, items } }
              })} />
            </div>
          </div>
          <Field {...field(`${path}.question`)} label="질문" required value={item.question} maxLength={100} onChange={question => updateInterview(item.id, { question })} placeholder={editorPlaceholders.interviewQuestion} />
          <Field {...field(`${path}.groomAnswer`)} label="신랑 답변" required value={item.groomAnswer} multiline maxLength={1000} onChange={groomAnswer => updateInterview(item.id, { groomAnswer })} placeholder={editorPlaceholders.groomAnswer} />
          <Field {...field(`${path}.brideAnswer`)} label="신부 답변" required value={item.brideAnswer} multiline maxLength={1000} onChange={brideAnswer => updateInterview(item.id, { brideAnswer })} placeholder={editorPlaceholders.brideAnswer} />
        </div>
      })}
      {c.interview.items.length === 0 && <div className="editor-empty-inline"><span className="editor-empty-symbol">Q</span><h3 className="editor-subgroup-title">우리의 이야기를 시작해요</h3><p>첫 만남부터 앞으로의 약속까지<br />자유롭게 담을 수 있어요.</p></div>}
      <AddButton disabled={c.interview.items.length >= 10} onClick={() => {
        const item: InterviewItem = { id: newId(), question: '', groomAnswer: '', brideAnswer: '' }
        setContent(previous => ({ ...previous, interview: { enabled: true, title: INTERVIEW_TITLE, items: [...previous.interview.items, item] } }))
      }}>질문 추가</AddButton>
    </FormGroup>
  </>

  if (section === 'rsvp') return <>
    <SectionHeading title="함께할 분들을 알아봐요" description="참석 여부 안내를 편집할 수 있어요. 하객 응답 접수는 준비 중이에요." />
    <FormGroup>
      <ToggleRow title="참석 여부 응답 받기" description="작성한 안내를 미리보기에서 확인할 수 있어요." checked={c.rsvp.enabled} onChange={enabled => setContent(previous => ({
        ...previous,
        rsvp: enabled ? { ...previous.rsvp, enabled } : { enabled: false, title: '', description: '' },
      }))} />
      {c.rsvp.enabled && <>
        <h3 className="editor-subgroup-title editor-input-group-title">응답 안내</h3>
        <Field {...field('rsvp.title')} label="제목" required value={c.rsvp.title} maxLength={50} onChange={title => set('rsvp', { ...c.rsvp, title })} placeholder={editorPlaceholders.rsvpTitle} />
        <Field {...field('rsvp.description')} label="안내 문구" required value={c.rsvp.description} multiline maxLength={300} onChange={description => set('rsvp', { ...c.rsvp, description })} placeholder={editorPlaceholders.rsvpDescription} />
      </>}
    </FormGroup>
  </>

  if (section === 'guestbook') {
    const photo = c.guestbookPhoto
    return <>
      <SectionHeading title="축하의 마음이 모이는 곳" description="방명록을 미리 꾸밀 수 있어요. 하객 메시지 접수는 준비 중이에요." />
      <FormGroup>
        <ToggleRow title="방명록 표시" description="편집 미리보기에서 방명록을 표시해요." checked={c.guestbookEnabled} onChange={guestbookEnabled => setContent(previous => ({
          ...previous,
          guestbookEnabled,
          guestbookPhoto: guestbookEnabled ? previous.guestbookPhoto : null,
        }))} />
        {c.guestbookEnabled && <>
          <div className="editor-group-heading">
            <h3 className="editor-subgroup-title editor-input-group-title">방명록 사진</h3>
            <p>방명록에 함께 담을 두 사람의 사진이에요.</p>
          </div>
          <RequiredNotice enabled error={fieldErrors.guestbookPhoto} />
          <div className="editor-guestbook-photo">
            {photo ? <PhotoCard photo={photo} onClick={() => onPhotoAction(photo.id)} onDelete={() => onPhotoDelete('guestbook', photo.id)} /> : <PhotoUploadButton kind="guestbook" onClick={() => onPhotoUpload('guestbook')} />}
          </div>
          {photo && <p className="editor-field-hint">사진을 누르면 표시 영역을 조정할 수 있어요.</p>}
        </>}
      </FormGroup>
    </>
  }

  return <>
    <SectionHeading title="두 사람다운 첫장" description="글꼴과 공유할 때 보이는 제목·설명을 다듬어요." />
    <FormGroup title="글꼴" description="색상은 템플릿의 분위기에 맞춰 적용돼요."><button className="editor-setting-row" onClick={onFont}><span className="editor-setting-icon"><Type size={21} /></span><div><strong>글꼴</strong><span>{getFontOption(c.font).label}</span></div><ChevronRight size={20} /></button></FormGroup>
    <FormGroup title="공유 미리보기" description="링크를 보낼 때 보이는 제목과 설명이에요.">
      <Field {...field('shareTitle')} label="제목" value={c.shareTitle} maxLength={60} onChange={value => set('shareTitle', value)} placeholder={editorPlaceholders.shareTitle} />
      <Field {...field('shareDescription')} label="내용" value={c.shareDescription} maxLength={120} multiline onChange={value => set('shareDescription', value)} placeholder={editorPlaceholders.shareDescription} />
      <p className="editor-share-preview-label">예시</p>
      <div className="editor-share-preview" role="group" aria-label="카카오톡 공유 카드 예시">
        <div className="editor-share-preview-image">
          <img key={c.heroPhoto?.url} src={c.heroPhoto?.url || '/images/mascot/firstpages-mascot-600.png'}
            data-cover={c.heroPhoto?.url ? '' : undefined} alt="" onError={event => {
              const image = event.currentTarget
              if (!image.hasAttribute('data-cover')) return
              image.removeAttribute('data-cover')
              image.src = '/images/mascot/firstpages-mascot-600.png'
            }} />
        </div>
        <div className="editor-share-preview-content">
          <strong>{c.shareTitle.trim() || '입력한 제목이 여기에 표시돼요'}</strong>
          <p>{c.shareDescription.trim() || '입력한 내용이 여기에 표시돼요'}</p>
          <span className="editor-share-preview-action">첫장에서 확인</span>
        </div>
        <div className="editor-share-preview-brand"><BrandSymbol size={16} />첫장.</div>
      </div>
    </FormGroup>
  </>
}
