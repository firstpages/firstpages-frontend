import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Template } from '../catalog'
import type { InvitationContent } from '@/features/invitations/types'
import { photoCropStyle } from '@/features/invitations/photo-crop'
import { createEmptyContent } from '../catalog'
import { isTemplateSampleImage } from '../sample-images'
import { SampleImageSizes, useSampleImageSources } from '../sample-image-sources'
import { TemplateIntro } from '@/features/invitation/TemplateIntro'
import { formatWeddingDate, templateStyle } from '@/features/invitation/template-presentation'
import '../templates.css'
import '@/features/invitation/invitation-sample-images.css'
import '@/features/invitation/invitation-paper-surface.css'

type TemplateCoverProps = { template: Template; className?: string; content?: InvitationContent; thumbnail?: boolean }

export function TemplateCover({ template, className = '', content, thumbnail = false }: TemplateCoverProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const preview = content ?? {
    ...createEmptyContent(template.id),
    font: template.font,
    heroPhoto: template.cover ? {
      id: `cover-${template.id}`, url: template.cover, name: template.name,
      status: 'ready' as const, focalX: 50, focalY: 50, zoom: 1,
    } : null,
  }
  const photo = preview.heroPhoto
  const imageSources = useSampleImageSources(photo?.url, thumbnail)
  if (template.layout) {
    const designCover = <DesignCover template={template} className={className} content={preview} />
    return thumbnail ? <SampleImageSizes.Provider value="(max-width: 430px) 50vw, 215px">{designCover}</SampleImageSizes.Provider> : designCover
  }
  const hasPhoto = photo && failedImage !== photo.url
  const samplePhoto = !!photo && isTemplateSampleImage(photo.url)
  const date = formatWeddingDate(preview.date, preview.time).shortDate
  const photoStyle: CSSProperties | undefined = photo ? samplePhoto ? { objectFit: 'contain', objectPosition: 'center', transform: 'none', clipPath: 'none', filter: 'none' } : photoCropStyle(photo) : undefined
  const style = {
    ...templateStyle(template, content?.font ?? template.font),
    '--cover-background': template.background,
    '--cover-accent': template.accent,
  } as CSSProperties

  return (
    <div className={`template-cover inv-paper-surface template-theme-${template.theme} ${className}`} data-has-photo={!!hasPhoto} data-template-sample={samplePhoto || undefined} style={style} aria-hidden="true">
      <span className="cover-eyebrow">The beginning of us</span>
      {hasPhoto && template.theme !== 'photo' ? <img src={photo.url} {...imageSources} className="cover-example-image" data-photo-id={photo.id} data-template-sample={samplePhoto || undefined} alt="" loading="lazy" style={photoStyle} onError={() => setFailedImage(photo.url)} /> : template.theme === 'photo' ? (
        <>
          {hasPhoto ? <img src={photo.url} {...imageSources} alt="" className="cover-photo-image" data-photo-id={photo.id} data-template-sample={samplePhoto || undefined} style={photoStyle} loading="lazy" onError={() => setFailedImage(photo.url)} /> : <div className="cover-photo-fallback"><span>J &amp; S</span></div>}
          <span className="cover-photo-title">Our<br /><em>forever</em></span>
        </>
      ) : template.theme === 'floral' ? (
        <>
          <svg className="cover-botanical" viewBox="0 0 200 220" fill="none">
            <g stroke="currentColor" strokeWidth="0.8">
              <path d="M102 210C98 165 104 112 95 40M100 179C72 162 50 131 47 95M101 149C129 133 152 106 154 68M98 119C77 98 68 72 69 46" />
              <path d="M66 145C45 139 35 122 40 109C56 110 70 125 66 145ZM57 123C73 106 69 89 57 82C45 90 43 108 57 123ZM119 134C116 113 130 100 144 102C147 117 137 133 119 134ZM141 104C135 85 143 73 157 69C166 83 160 99 141 104ZM96 78C80 66 81 49 93 39C108 47 111 65 96 78ZM82 89C65 83 58 66 67 55C82 56 90 73 82 89Z" />
            </g>
            <g fill="currentColor" opacity=".13"><ellipse cx="73" cy="54" rx="12" ry="19" transform="rotate(-28 73 54)" /><ellipse cx="153" cy="78" rx="13" ry="19" transform="rotate(34 153 78)" /></g>
            <g stroke="currentColor" strokeWidth=".8"><path d="M98 49C72 52 71 25 86 22C85 4 111 4 112 22C132 27 122 51 98 49Z" /><path d="M97 42C84 40 82 31 92 26C91 16 104 16 104 26C115 31 109 41 97 42Z" /></g>
          </svg>
          <span className="cover-korean">우리의 봄날</span>
        </>
      ) : template.theme === 'handwriting' ? (
        <>
          <span className="cover-handwriting-title">Love,<br /><em>always</em></span>
          <span className="cover-drawn-heart"><svg viewBox="0 0 54 46" fill="none"><path d="M27 41C10 30 1 18 8 8C15-1 27 8 27 13C28 1 45 1 47 13C49 23 39 34 27 41Z" stroke="currentColor" strokeWidth="1.2" /></svg></span>
        </>
      ) : (
        <>
          <span className="cover-monogram">J<span>&</span>S</span>
          <span className="cover-minimal-title">함께하는 모든 날</span>
        </>
      )}
      <div className="cover-bottom"><span>{preview.groomName || '신랑'} <i>그리고</i> {preview.brideName || '신부'}</span>{date && <span className="cover-date">{date}</span>}</div>
    </div>
  )
}

function DesignCover({ template, className, content }: TemplateCoverProps & { content: InvitationContent }) {
  const cover = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = cover.current
    if (!element) return
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    size.observe(element)
    const visibility = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); visibility.disconnect() }
    }, { rootMargin: '160px' })
    visibility.observe(element)
    return () => { size.disconnect(); visibility.disconnect() }
  }, [])
  return <div ref={cover} className={`template-cover inv-paper-surface template-design-cover ${className ?? ''}`} style={{ ...templateStyle(template, content.font), backgroundColor: template.background }} aria-hidden="true">
    {visible && <div className="template-cover-canvas" style={{ ...templateStyle(template, content.font), transform: `scale(${width / 430})` }}><TemplateIntro template={template} content={content} groom={content.groomName || '신랑'} bride={content.brideName || '신부'} date={formatWeddingDate(content.date, content.time)} /></div>}
  </div>
}
