import { Heart } from 'lucide-react'
import { InvitationPhoto } from './InvitationPhoto'
import type { TemplateHeroProps } from './template-presentation'
import './reference-hero-a.css'

function Photo({ content, groom, bride, preview }: TemplateHeroProps) {
  return <div className={`reference-a-photo${preview && !content.heroPhoto ? ' has-image-placeholder' : ''}`}><InvitationPhoto photo={content.heroPhoto} alt={`${groom} · ${bride}의 웨딩 사진`} placeholder={preview ? 'hero' : undefined} /></div>
}

function Names({ groom, bride }: Pick<TemplateHeroProps, 'groom' | 'bride'>) {
  return <h1 className="reference-a-names"><span>{groom}</span><i aria-hidden="true">·</i><span>{bride}</span></h1>
}

function EventDetails({ content, date }: TemplateHeroProps) {
  return <div className="reference-a-event">
    <p>{date.fullDate || '예식일을 정해 주세요'}{date.time && <> {date.time}</>}</p>
    <p>{content.venueName || '소중한 분들을 모실 곳'}{content.hall && <> {content.hall}</>}</p>
  </div>
}

export function ReferenceHeroA(props: TemplateHeroProps) {
  const { template, content, groom, bride, date } = props

  if (template.layout === 'just-one-day') {
    const parts = content.date && date.shortDate ? content.date.split('-') : []
    const numbers = parts.length === 3 ? [parts[0].slice(-2), parts[1], parts[2]] : ['—', '—', '—']
    return <section className="template-intro template-intro-just-one-day">
      <Photo {...props} /><div className="reference-a-shade" aria-hidden="true" />
      <p className="reference-a-stack-kicker">A DAY TO REMEMBER</p>
      <div className="reference-a-date-stack" aria-label={date.fullDate || '예식일을 정해 주세요'}>{numbers.map((number, index) => <span key={index} aria-hidden="true">{number}</span>)}</div>
      <div className="reference-a-stack-details"><Names groom={groom} bride={bride} /><EventDetails {...props} /></div>
    </section>
  }

  if (template.layout === 'cover-b') return <section className="template-intro template-intro-cover-b" data-has-photo={Boolean(content.heroPhoto)}>
    <Photo {...props} />
    <div className="reference-a-cover-copy">
      <h1 className="reference-a-cover-title">
        <img src="/images/templates/paper-cover/wedding-day.png" alt="Wedding Day" width={2172} height={724} draggable={false} />
      </h1>
      <EventDetails {...props} />
    </div>
  </section>

  if (template.layout === 'photo-backdrop') return <section className="template-intro template-intro-photo-backdrop">
    <div className="reference-a-backdrop-visual"><Photo {...props} /></div>
    <div className="reference-a-backdrop-copy">
      <div className="reference-a-backdrop-heading"><p>The beginning of our story</p><Names groom={groom} bride={bride} /></div>
      <dl className="reference-a-backdrop-details"><div><dt>일시</dt><dd>{date.fullDate || '예식일을 정해 주세요'}{date.time && <> {date.time}</>}</dd></div><div><dt>장소</dt><dd>{content.venueName || '소중한 분들을 모실 곳'}{content.hall && <> {content.hall}</>}</dd></div></dl>
    </div>
  </section>

  if (template.layout === 'wide-green-day') return <section className="template-intro template-intro-wide-green-day">
    <Photo {...props} /><div className="reference-a-shade" aria-hidden="true" />
    <h1 className="reference-a-edge-names"><span>{groom}</span><span>{bride}</span></h1>
    <div className="reference-a-brush-title" aria-hidden="true"><span>우리,</span><span>결혼합니다</span></div>
    <div className="reference-a-green-details"><EventDetails {...props} /></div>
  </section>

  if (template.layout === 'side-by-side') {
    const englishDate = date.shortDate ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date(`${content.date}T12:00:00+09:00`)) : ''
    return <section className="template-intro template-intro-side-by-side">
      <div className="reference-a-quiet-heading"><p className="reference-a-quiet-kicker">OUR WEDDING DAY</p><h1 className="reference-a-quiet-names"><span>{groom}</span><Heart size={14} strokeWidth={1} aria-hidden="true" /><span>{bride}</span></h1>{englishDate && <p className="reference-a-quiet-date">{englishDate}</p>}</div>
      <Photo {...props} />
      <div className="reference-a-quiet-details"><EventDetails {...props} /></div>
    </section>
  }

  return null
}
