import { InvitationPhoto } from './InvitationPhoto'
import type { TemplateHeroProps } from './template-presentation'
import './heart-note.css'

/** Decorative lettering and stickers are fixed artwork; all personal copy uses existing fields. */
export function HeartNoteHero({ content, groom, bride, date, preview }: TemplateHeroProps) {
  return <section className="template-intro template-intro-heart-note">
    <div className="heart-note-stickers" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => <span className={`heart-note-sticker heart-note-sticker-${index + 1}`} key={index}><img src="/images/templates/heart-note/paper-heart-v1.png" alt="" draggable={false} /></span>)}</div>
    <div className="heart-note-intro"><p>{groom} · {bride}</p><span>THE WEDDING DAY</span></div>
    <div className="heart-note-photo-scene">
      <div className="heart-note-photo"><div className="heart-note-photo-window"><InvitationPhoto photo={content.heroPhoto} alt={`${groom}·${bride}의 웨딩 사진`} placeholder={preview ? 'hero' : undefined} /></div></div>
    </div>
    <div className="heart-note-event"><p className="heart-note-date">{date.shortDate || '예식 날짜'}{date.time && <span> · {date.time}</span>}</p><h1>{groom} · {bride}</h1><p className="heart-note-venue">{content.venueName || '소중한 분들을 모실 곳'}{content.hall && <span>{content.hall}</span>}</p></div>
  </section>
}
