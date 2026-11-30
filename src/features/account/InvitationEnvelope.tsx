import { BrandHeart } from '@/components/brand/BrandSymbol'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { useId, useState } from 'react'
import type { Photo } from '@/features/invitations/types'
import { photoCropStyle } from '@/features/invitations/photo-crop'

const backOutline = 'M12 161L140 18Q150 7 160 18L288 161V359Q288 367 280 367H20Q12 367 12 359Z'
const frontOutline = 'M12 161L150 256L288 161V359Q288 367 280 367H20Q12 367 12 359Z'
type CoverProps = {
  invitationId: string
  photo: Photo | null
  displayedPhoto?: Photo
  coversLoading: boolean
  showCoverSpinner: boolean
}

export function InvitationEnvelope(cover: CoverProps) {
  const id = useId()
  const grain = `${id}-paper`
  return <div className="invitation-envelope" aria-hidden="true">
    <svg className="invitation-envelope-back" viewBox="0 0 300 375" fill="none">
      <defs>
        <pattern id={grain} patternUnits="userSpaceOnUse" width="385" height="148"><image href="/images/paper/paper-cover-review-v1.png" width="385" height="148" /></pattern>
      </defs>
      <path d={backOutline} fill="var(--envelope-paper)" />
      <path className="envelope-paper-grain" d={backOutline} fill={`url(#${grain})`} />
      <path className="envelope-outline" d={backOutline} />
      <path className="envelope-lining-edge" d="M17 162L143 27Q150 19 157 27L283 162" />
    </svg>
    <div className="invitation-envelope-paper">
      <DashboardThumbnail {...cover} />
    </div>
    <svg className="invitation-envelope-front" viewBox="0 0 300 375" fill="none">
      <path d={frontOutline} fill="var(--envelope-paper)" />
      <path className="envelope-paper-grain" d={frontOutline} fill={`url(#${grain})`} />
      <path className="envelope-fold-line" d="M12 161L150 256L288 161M12 359L132 249Q150 239 168 249L288 359" />
      <path className="envelope-outline" d="M12 161V359Q12 367 20 367H280Q288 367 288 359V161" />
    </svg>
    <EnvelopeHeart />
  </div>
}

function DashboardThumbnail({ invitationId, photo, displayedPhoto, coversLoading, showCoverSpinner }: CoverProps) {
  if (!photo?.url) return <ThumbnailFallback />
  const previous = displayedPhoto?.url !== photo.url ? displayedPhoto : null
  const layers = previous ? [previous, photo] : [photo]
  return <>
    {!displayedPhoto && !coversLoading && <ThumbnailFallback failed />}
    {!displayedPhoto && coversLoading && showCoverSpinner && <div className="dashboard-cover-loading"><LoadingSpinner /></div>}
    {layers.map(layer => <img
      key={layer.url}
      className="dashboard-hero-thumbnail"
      data-cover-invitation={layer === photo ? invitationId : undefined}
      src={layer.url}
      alt=""
      loading="eager"
      decoding="async"
      draggable={false}
      style={{ ...photoCropStyle(layer), visibility: layer.url === displayedPhoto?.url ? undefined : 'hidden' }}
    />)}
  </>
}

function ThumbnailFallback({ failed = false }: { failed?: boolean }) {
  return <div className="dashboard-thumbnail-fallback"><span>{failed ? '대표 사진을 불러오지 못했어요' : '대표 사진이 없어요'}</span></div>
}

function EnvelopeHeart() {
  const [failed, setFailed] = useState(false)
  return <span className="invitation-envelope-heart">{failed ? <BrandHeart /> : <img src="/images/envelope/painted-heart-v1.png" alt="" loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} />}</span>
}
