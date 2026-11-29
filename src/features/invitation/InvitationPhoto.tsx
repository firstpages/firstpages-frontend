import { useState } from 'react'
import { Heart } from 'lucide-react'
import type { Photo } from '@/features/invitations/types'
import { photoCropStyle } from '@/features/invitations/photo-crop'
import { useSampleImageSources } from '@/features/templates/sample-image-sources'
import { isTemplateSampleImage } from '@/features/templates/sample-images'
import { InvitationImagePlaceholder, type ImagePlaceholderKind } from './InvitationImagePlaceholder'
import './invitation-sample-images.css'

export function InvitationPhoto({ photo, alt, loading, placeholder }: { photo: Photo | null | undefined; alt: string; loading?: 'lazy'; placeholder?: ImagePlaceholderKind }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const imageSources = useSampleImageSources(photo?.url)
  const isSample = !!photo && isTemplateSampleImage(photo.url)
  if (!photo && placeholder) return <InvitationImagePlaceholder kind={placeholder} />
  return !photo?.url || failedUrl === photo.url ? <div className="inv-image-fallback" data-photo-id={photo?.id} role="img" aria-label={photo ? '사진을 불러오지 못했어요' : '두 사람의 사진이 담길 자리'}><Heart size={27} strokeWidth={1.2} /><span>{photo ? '사진을 불러오지 못했어요' : '우리의 가장 소중한 순간'}</span></div> : <img src={photo.url} {...imageSources} alt={alt} loading={loading} data-photo-id={photo.id} data-template-sample={isSample || undefined} onError={() => setFailedUrl(photo.url)} style={isSample ? { objectFit: 'contain', objectPosition: 'center', transform: 'none', clipPath: 'none', filter: 'none' } : photoCropStyle(photo)} />
}
