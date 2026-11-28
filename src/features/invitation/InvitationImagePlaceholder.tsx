import { ImageIcon } from 'lucide-react'
import './invitation-image-placeholder.css'

const labels = {
  hero: ['대표 사진이 들어갈 자리예요', '사진·인사말에서 대표 사진을 추가해 주세요'],
  gallery: ['갤러리 사진이 들어갈 자리예요', '사진·인사말에서 함께한 순간을 추가해 주세요'],
  guestbook: ['방명록 사진이 들어갈 자리예요', '방명록에서 두 사람의 사진을 추가해 주세요'],
} as const

export type ImagePlaceholderKind = keyof typeof labels

export function InvitationImagePlaceholder({ kind }: { kind: ImagePlaceholderKind }) {
  const [title, description] = labels[kind]
  return <div className="inv-image-fallback inv-image-placeholder" data-image-placeholder={kind}>
    <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" />
    <strong>{title}</strong><p>{description}</p>
  </div>
}
