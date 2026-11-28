import { Heart } from 'lucide-react'
import { InvitationPhoto } from './InvitationPhoto'
import type { TemplateHeroProps } from './template-presentation'
import './reference-hero-b.css'

function EventDetails({ content, date }: Pick<TemplateHeroProps, 'content' | 'date'>) {
  return <div className="reference-b-event">
    <p>{date.fullDate || '소중한 날을 기다려요'}{date.time && <> · {date.time}</>}</p>
    {(content.venueName || content.hall) && <p>{content.venueName}{content.venueName && content.hall ? ' · ' : ''}{content.hall}</p>}
  </div>
}

export function ReferenceHeroB({ template, content, groom, bride, date, preview }: TemplateHeroProps) {
  const className = `template-intro template-intro-${template.layout}`
  const photoAlt = `${groom} · ${bride}의 웨딩 사진`

  if (template.layout === 'same-pace') return <section className={className} aria-label="두 사람의 영화 같은 시작">
    <div className="reference-b-film-photo"><InvitationPhoto photo={content.heroPhoto} alt={photoAlt} placeholder={preview ? 'hero' : undefined} /></div>
    <p className="reference-b-film-opening">A STORY OF TWO</p>
    <div className="reference-b-film-copy">
      <p className="reference-b-film-kicker">우리의 가장 좋은 장면</p>
      <h1>우리, 함께하는 영화</h1>
      <div className="reference-b-film-names"><span>{groom}</span><span>{bride}</span></div>
      <EventDetails content={content} date={date} />
    </div>
  </section>

  if (template.layout === 'border-card') return <section className={className} aria-label="한 장의 정갈한 초대">
    <div className="reference-b-border-paper">
      <p className="reference-b-border-kicker">A LETTER OF LOVE</p>
      <div className="reference-b-border-photo"><InvitationPhoto photo={content.heroPhoto} alt={photoAlt} placeholder={preview ? 'hero' : undefined} /></div>
      <h1 className="reference-b-border-names"><span>{groom}</span><i>&amp;</i><span>{bride}</span></h1>
      <span className="reference-b-border-rule" aria-hidden="true" />
      <EventDetails content={content} date={date} />
    </div>
  </section>

  if (template.layout === 'panel-poster') {
    const gallery = content.galleryEnabled ? content.gallery.filter(photo => photo.status === 'ready') : []
    return <section className={className} aria-label="나란한 장면으로 전하는 초대">
      <h1 className="reference-b-panel-names"><span>{groom}</span><span>{bride}</span></h1>
      <div className="reference-b-panels">
        <div className="reference-b-panel-side" aria-hidden="true"><InvitationPhoto photo={gallery[0] ?? content.heroPhoto} alt="" /></div>
        <div className="reference-b-panel-main"><InvitationPhoto photo={content.heroPhoto} alt={photoAlt} placeholder={preview ? 'hero' : undefined} /></div>
        <div className="reference-b-panel-side" aria-hidden="true"><InvitationPhoto photo={gallery[1] ?? content.heroPhoto} alt="" /></div>
      </div>
      <div className="reference-b-panel-bottom"><p className="reference-b-panel-kicker">OUR WEDDING DAY</p><EventDetails content={content} date={date} /></div>
    </section>
  }

  if (template.layout === 'slow-and-clear') return <section className={className} aria-label="사진 한 장에 담은 두 사람의 시작">
    <p className="reference-b-polaroid-kicker">OUR LITTLE MOMENT</p>
    <div className="reference-b-polaroid">
      <span className="reference-b-polaroid-tape" aria-hidden="true" />
      <div className="reference-b-polaroid-photo"><InvitationPhoto photo={content.heroPhoto} alt={photoAlt} placeholder={preview ? 'hero' : undefined} /></div>
      <h1 className="reference-b-polaroid-names"><span>{groom}</span><Heart size={20} aria-hidden="true" /><span>{bride}</span></h1>
    </div>
    <EventDetails content={content} date={date} />
  </section>

  if (template.layout === 'with-love') return <section className={className} aria-label="사랑을 담아 보내는 초대">
    <div className="reference-b-love-photo"><InvitationPhoto photo={content.heroPhoto} alt={photoAlt} placeholder={preview ? 'hero' : undefined} /></div>
    <h1 className="reference-b-love-names"><span>{groom}</span><span>{bride}</span></h1>
    <p className="reference-b-love-script" aria-hidden="true">With love,</p>
    <div className="reference-b-love-bottom"><p className="reference-b-love-kicker">서로의 하루가 되는 날</p><EventDetails content={content} date={date} /></div>
  </section>

  return null
}
