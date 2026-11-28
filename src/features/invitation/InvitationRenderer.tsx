import { INTERVIEW_TITLE, isCompleteInterviewItem } from '@/features/invitations/interview'
import { useRef } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, Copy, Heart, Share2 } from 'lucide-react'
import { useStudio } from '@/app/store'
import { copyText } from '@/lib/browser'
import type { InvitationContent } from '@/features/invitations/types'
import { templates } from '@/features/templates/catalog'
import { getFontOption } from '@/features/templates/fonts'
import { GuestbookSection } from '@/features/responses/GuestForms'
import { RsvpSection } from '@/features/responses/RsvpSection'
import { KakaoMap } from './KakaoMap'
import { WeddingCountdown } from './WeddingCountdown'
import { TemplateIntro } from './TemplateIntro'
import { InvitationPhoto as PhotoImage } from './InvitationPhoto'
import { formatWeddingDate, templateStyle } from './template-presentation'
import { getTemplatePresentation, usesSwipeGallery, type InvitationSection } from './template-themes'
import { InvitationGallery } from './InvitationGallery'
import { InvitationImagePlaceholder } from './InvitationImagePlaceholder'
import { InvitationAccounts } from './InvitationAccounts'
import { InvitationContacts } from './InvitationContacts'
import { getInvitationContactGroups } from './invitation-contacts'
import { InvitationPhotoViewer } from './InvitationPhotoViewer'
import { usePhotoViewer } from './use-photo-viewer'
import { useInvitationReveal } from './use-invitation-reveal'
import './invitation.css'
import './template-themes.css'
import './invitation-reveal.css'
import './invitation-paper-surface.css'

type Mode = 'public' | 'preview' | 'sample'

export function InvitationRenderer({ content, mode, invitationId, publicId }: {
  content: InvitationContent
  mode: Mode
  invitationId?: string
  publicId?: string
}) {
  const { notify } = useStudio()
  const revealRoot = useRef<HTMLElement>(null)
  useInvitationReveal(revealRoot, `${mode}:${invitationId ?? ''}:${content.templateId}:${content.templateVersion}`)
  const photoViewer = usePhotoViewer()
  const groom = content.groomName.trim() || (mode === 'preview' ? '신랑 이름' : '신랑')
  const bride = content.brideName.trim() || (mode === 'preview' ? '신부 이름' : '신부')
  const date = formatWeddingDate(content.date, content.time)
  const template = templates.find((item) => item.id === content.templateId && item.version === content.templateVersion)
  const isFlower = template?.theme === 'floral'
  const isPhoto = template?.theme === 'photo'
  const isHandwriting = getFontOption(content.font).category === 'handwriting'
  const visibleParents = content.parentsEnabled ? content.parents.filter((person) => person.name.trim()) : []
  const contactGroups = getInvitationContactGroups(content)
  const gallery = content.gallery.filter((photo) => mode !== 'public' || photo.status === 'ready')
  const accounts = content.accounts.filter((account) => account.bank.trim() && account.holder.trim() && account.number.trim())
  const interviews = content.interview.items.filter(isCompleteInterviewItem)
  const showGreeting = content.greeting.enabled && Boolean(content.greeting.title.trim() && content.greeting.body.trim())
  const notices = content.notices.filter((notice) => notice.title.trim() && notice.body.trim())
  const transport = content.transport.enabled ? [
    { label: '대중교통', text: content.transport.transit },
    { label: '주차 안내', text: content.transport.parking },
    { label: '셔틀 안내', text: content.transport.shuttle },
  ].filter(({ text }) => text.trim()) : []
  const hasCoordinates = content.locationConfirmed && content.lat !== null && content.lng !== null
  const directionUrl = hasCoordinates ? `https://map.kakao.com/link/to/${encodeURIComponent(content.venueName)},${content.lat},${content.lng}` : `https://map.kakao.com/link/search/${encodeURIComponent(content.address || content.venueName)}`
  const style = templateStyle(template ?? templates[0], content.font)
  const presentation = getTemplatePresentation(content.templateId)
  const swipeGallery = usesSwipeGallery(content.templateId)

  async function copy(value: string, message: string) {
    const copied = await copyText(value)
    notify(copied ? message : '복사할 내용을 길게 눌러주세요', copied ? 'success' : 'error')
  }

  async function share() {
    if (mode !== 'public') return
    if (navigator.share) {
      try {
        await navigator.share({ title: content.shareTitle || `${groom} · ${bride}의 결혼식`, text: content.shareDescription || '소중한 날에 초대해요.', url: window.location.href })
      } catch (caught) {
        if (!(caught instanceof DOMException && caught.name === 'AbortError')) await copy(window.location.href, '청첩장 링크를 복사했어요')
      }
    } else await copy(window.location.href, '청첩장 링크를 복사했어요')
  }

  const sections: Record<InvitationSection, ReactNode> = {
    greeting: (showGreeting || visibleParents.length > 0) && <section className="inv-section inv-greeting">
      {showGreeting && <><p className="inv-eyebrow">소중한 당신께</p><h2>{content.greeting.title || '함께 여는 첫 장'}</h2>{content.greeting.body.trim() && <p className="inv-prose">{content.greeting.body}</p>}</>}
      {visibleParents.length > 0 && <div className="inv-family-lines">{(['groom', 'bride'] as const).map((side) => {
        const parents = visibleParents.filter((person) => person.side === side)
        if (!parents.length) return null
        return <p key={side}><span>{parents.map((person) => `${person.relation} ${person.name}`).join(' · ')}</span><small>의 {side === 'groom' ? '아들' : '딸'}</small><strong>{side === 'groom' ? groom : bride}</strong></p>
      })}</div>}
    </section>,

    contacts: contactGroups.length > 0 && <InvitationContacts groups={contactGroups} />,

    calendar: content.date && <section className="inv-section inv-calendar-section"><p className="inv-eyebrow">우리의 약속</p><h2>{date.calendarTitle}</h2><p className="inv-calendar-subtitle">{date.fullDate} {date.time}</p><WeddingCalendar value={content.date} /><WeddingCountdown key={`${content.date}T${content.time}`} date={content.date} time={content.time} groom={groom} bride={bride} /></section>,

    gallery: ((content.galleryEnabled && gallery.length > 0) || (mode === 'preview' && content.gallery.length === 0)) && <section className="inv-section inv-gallery-section"><p className="inv-eyebrow">같은 시선으로 쌓아온</p><h2>우리의 순간들</h2>{gallery.length === 0 ? <div className="inv-gallery-placeholder"><InvitationImagePlaceholder kind="gallery" /></div> : swipeGallery ? <InvitationGallery photos={gallery} mode={mode} onPhotoOpen={photoViewer.openPhoto} /> : <div className="inv-gallery">{gallery.map((photo, index) => <button type="button" key={photo.id} onClick={() => photoViewer.openPhoto(photo)} aria-label={`웨딩 사진 ${index + 1} 확대하기`}><PhotoImage photo={photo} alt={`두 사람의 웨딩 사진 ${index + 1}`} loading="lazy" />{photo.status !== 'ready' && mode === 'preview' && <span className="inv-gallery-status">{photo.status === 'error' ? '처리 실패' : '처리 중'}</span>}</button>)}</div>}<p className="inv-small" hidden={gallery.length === 0}>{swipeGallery && gallery.length > 1 ? '좌우로 넘겨 보고, 사진을 누르면 크게 볼 수 있어요.' : '사진을 누르면 크게 볼 수 있어요.'}</p></section>,

    interview: content.interview.enabled && interviews.length > 0 && <section className="inv-section inv-interview"><p className="inv-eyebrow">오래도록 나누고 싶은</p><h2>{INTERVIEW_TITLE}</h2><div className="inv-reveal-list">{interviews.map((item, index) => <article key={item.id} className="inv-interview-item"><span className="inv-question-number">{String(index + 1).padStart(2, '0')}</span><h3>{item.question}</h3><div className="inv-answer"><small>{groom}</small><p>{item.groomAnswer}</p></div><div className="inv-answer"><small>{bride}</small><p>{item.brideAnswer}</p></div></article>)}</div></section>,

    location: <section className="inv-section inv-location"><p className="inv-eyebrow">마음을 나눌 곳</p><h2>오시는 길</h2><h3 className="inv-venue-name">{content.venueName || <Placeholder mode={mode}>예식장을 입력해 주세요</Placeholder>}</h3>{content.hall && <p className="inv-hall">{content.hall}</p>}<div className="inv-address-line"><p>{content.address || <Placeholder mode={mode}>주소를 입력해 주세요</Placeholder>}</p>{content.address && content.templateId !== 'our-moment' && <button type="button" onClick={() => copy(content.address, '예식장 주소를 복사했어요.')} aria-label="예식장 주소 복사"><Copy size={16} /></button>}</div><KakaoMap lat={content.lat} lng={content.lng} confirmed={content.locationConfirmed} venue={content.venueName} />{(content.address || content.venueName) && <div className="inv-map-links"><a href={directionUrl} target="_blank" rel="noreferrer">길찾기</a></div>}
      {transport.length > 0 && <div className="inv-transport inv-reveal-list">{transport.map(({ label, text }) => <div key={label}><h3>{label}</h3><p>{text}</p></div>)}</div>}
    </section>,

    notices: content.noticesEnabled && notices.length > 0 && <section className="inv-section inv-notices"><p className="inv-eyebrow">함께하실 분들께</p><h2>안내드려요</h2>{notices.map((notice) => <article key={notice.id}><h3>{notice.title || '안내'}</h3><p>{notice.body}</p></article>)}</section>,

    accounts: content.accountsEnabled && accounts.length > 0 && <section className="inv-section inv-accounts"><p className="inv-eyebrow">축하의 마음 전하는 곳</p><h2>마음을 전해요</h2><p className="inv-prose">함께해 주시는 마음만으로도 감사해요.<br />보내주신 축하, 소중히 간직할게요.</p><InvitationAccounts accounts={accounts} onCopy={number => void copy(number, '계좌번호를 복사했어요')} /></section>,

    rsvp: content.rsvp.enabled && (mode !== 'public' || publicId) && <RsvpSection content={content} mode={mode} publicId={publicId} />,

    guestbook: content.guestbookEnabled && (mode !== 'public' || publicId) && <GuestbookSection mode={mode} publicId={publicId} photo={content.guestbookPhoto} />,
  }

  return <article ref={revealRoot} className={`invitation-renderer inv-paper-surface ${isFlower ? 'inv-floral' : ''} ${isPhoto ? 'inv-photo-design' : ''} ${isHandwriting ? 'inv-handwriting' : ''} ${template?.layout ? `inv-designed inv-layout-${template.layout}` : ''} inv-presentation-${presentation.style}`} data-template={template?.id} style={style}>
    {template?.layout ? <TemplateIntro template={template} content={content} groom={groom} bride={bride} date={date} preview={mode === 'preview'} /> : <section className={`inv-cover ${content.heroPhoto ? 'has-photo' : 'no-photo'}`}>
      <div className="inv-cover-heading"><span className="inv-cover-kicker">우리의 첫 장</span><div className="inv-cover-date">{date.shortDate || '예식 날짜'}</div></div>
      {isFlower && <Botanical />}
      <h1><span>{groom}</span><i>&</i><span>{bride}</span></h1>
      <p className="inv-cover-subtitle">서로의 계절이 되어, 함께</p>
      {content.heroPhoto || mode === 'preview' ? <div className="inv-hero-photo"><PhotoImage photo={content.heroPhoto} alt={`${groom}·${bride}의 웨딩 사진`} placeholder={mode === 'preview' ? 'hero' : undefined} />{content.heroPhoto && content.heroPhoto.status !== 'ready' && mode === 'preview' && <span className="inv-photo-status">{content.heroPhoto.status === 'error' ? '사진 처리 실패 · 다시 확인해 주세요' : '선택한 사진 미리보기 · 처리 중'}</span>}</div> : <div className="inv-cover-art" aria-hidden="true"><div className="inv-art-ring" /><Heart size={34} strokeWidth={1} /><span>{groom.slice(0, 1)}<i>·</i>{bride.slice(0, 1)}</span><div className="inv-art-caption">서로의 가장 좋은 날</div></div>}
      <div className="inv-event-summary"><p>{date.fullDate || <Placeholder mode={mode}>예식 날짜를 입력해 주세요</Placeholder>}</p><p>{date.time || <Placeholder mode={mode}>예식 시간을 입력해 주세요</Placeholder>}</p><strong>{content.venueName || <Placeholder mode={mode}>예식장을 입력해 주세요</Placeholder>}{content.hall && <span>{content.hall}</span>}</strong></div>
      <div className="inv-cover-scroll" aria-hidden="true"><span>소중한 당신을 초대해요</span><ChevronDown size={16} /></div>
    </section>}

    <div className="inv-template-body" data-presentation={presentation.style}>
      {presentation.sections.filter(key => sections[key]).map((key, index) => <div className="inv-template-block" data-section={key} data-chapter={String(index + 1).padStart(2, '0')} key={key}>{sections[key]}</div>)}
    </div>
    <footer className="inv-footer"><p>기쁜 날, 함께해 주셔서 고마워요.</p><strong>{groom} <span>·</span> {bride}</strong>{mode === 'public' && <button type="button" className="inv-share-button" onClick={share}><Share2 size={15} /> 청첩장 공유하기</button>}<a href="/" className="inv-brand">첫장<span>우리의 시작을 담다</span></a></footer>
    <InvitationPhotoViewer photos={gallery} photoId={photoViewer.photoId} session={photoViewer.session} onClose={photoViewer.closePhoto} launcher={photoViewer.launcher} />
  </article>
}

function Placeholder({ mode, children }: { mode: Mode; children: ReactNode }) {
  return <span className={mode === 'preview' ? 'inv-placeholder' : ''}>{children}</span>
}

function Botanical() {
  return <svg className="inv-botanical" viewBox="0 0 120 80" fill="none" aria-hidden="true"><path d="M60 76C61 57 57 39 47 20M60 63C74 48 81 34 84 11M56 48C43 42 31 34 23 20M62 53C77 51 95 42 102 30" stroke="currentColor" strokeWidth="1.2" /><path d="M46 28C30 28 32 10 33 8C43 11 49 15 46 28ZM53 43C45 35 53 26 56 25C60 32 59 38 53 43ZM77 34C65 30 72 17 75 14C83 20 83 29 77 34ZM83 44C86 29 102 30 106 31C100 43 94 47 83 44ZM37 32C23 38 16 27 14 23C26 18 33 22 37 32Z" fill="currentColor" fillOpacity=".28" /></svg>
}

function WeddingCalendar({ value }: { value: string }) {
  const [year, month, day] = value.split('-').map(Number)
  const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return <div className="inv-calendar" aria-label={`${year}년 ${month}월 ${day}일 예식`}><div className="inv-weekdays">{['일', '월', '화', '수', '목', '금', '토'].map((weekday, index) => <span key={weekday} className={index === 0 ? 'is-sunday' : ''}>{weekday}</span>)}</div><div className="inv-calendar-days">{Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} />)}{Array.from({ length: days }, (_, index) => <span key={index} className={`${index + 1 === day ? 'is-wedding' : ''} ${(offset + index) % 7 === 0 ? 'is-sunday' : ''}`} aria-current={index + 1 === day ? 'date' : undefined}>{index + 1}</span>)}</div></div>
}
