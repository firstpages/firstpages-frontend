import type { TemplateHeroProps } from './template-presentation'
import { ReferenceHeroA } from './ReferenceHeroA'
import { ReferenceHeroB } from './ReferenceHeroB'
import { HeartNoteHero } from './HeartNoteHero'
import './template-intro.css'

const groupA = new Set(['just-one-day', 'cover-b', 'photo-backdrop', 'wide-green-day', 'side-by-side'])

export function TemplateIntro(props: TemplateHeroProps) {
  if (props.template.layout === 'heart-note') return <HeartNoteHero {...props} />
  return groupA.has(props.template.layout ?? '') ? <ReferenceHeroA {...props} /> : <ReferenceHeroB {...props} />
}
