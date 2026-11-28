import { useState, type ComponentPropsWithRef, type MouseEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { InvitationPhotoKind, Photo } from '@/features/invitations/types'
import { photoCropStyle } from '@/features/invitations/photo-crop'
import { isTemplateSampleImage } from '@/features/templates/sample-images'

export function EditorPhotoImage({ photo }: { photo: Photo }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const isSample = isTemplateSampleImage(photo.url)
  const unavailable = !photo.url || failedUrl === photo.url
  return <>
    {!unavailable && <img src={photo.url} alt={photo.name} draggable={false} data-photo-id={photo.id} data-template-sample={isSample || undefined} onError={() => setFailedUrl(photo.url)} style={isSample ? { objectFit: 'contain', objectPosition: 'center', transform: 'none', clipPath: 'none', filter: 'none' } : photoCropStyle(photo)} />}
    {photo.status !== 'ready' && <span className={`editor-photo-status ${photo.status === 'error' ? 'has-error' : ''}`}>{photo.status === 'processing' ? '사진 준비 중…' : '준비 실패 · 다시 선택해 주세요'}</span>}
    {unavailable && photo.status === 'ready' && <span className="editor-photo-status">사진을 미리 볼 수 없어요</span>}
  </>
}

export function PhotoCard({ photo, hero, onClick, onDelete, buttonProps }: {
  photo: Photo
  hero?: boolean
  onClick: () => void
  onDelete: () => void
  buttonProps?: ComponentPropsWithRef<'button'>
}) {
  const remove = (event: MouseEvent<HTMLButtonElement>) => {
    const region = event.currentTarget.closest('.editor-gallery-grid, .editor-form-group')
    onDelete()
    if (event.detail === 0 && region) requestAnimationFrame(() => region.querySelector<HTMLElement>('.editor-photo-open, .editor-photo-upload')?.focus({ preventScroll: true }))
  }
  return <div className={`editor-photo-card ${hero ? 'editor-hero-photo' : ''}`}>
    <button type="button" className="editor-photo-open" onClick={onClick} aria-label={`${photo.name} 사진 설정`} {...buttonProps}><EditorPhotoImage photo={photo} /></button>
    <Button type="button" variant="ghost" size="icon" className="icon-button editor-photo-remove" aria-label={`${photo.name} 사진 삭제`} onClick={remove}><span className="editor-photo-remove-mark"><X size={18} aria-hidden="true" /></span></Button>
  </div>
}

export function PhotoUploadButton({ kind, onClick }: { kind: InvitationPhotoKind; onClick: () => void }) {
  const label = { hero: '대표 사진 추가', gallery: '갤러리 사진 추가', guestbook: '방명록 사진 추가' }[kind]
  return <Button type="button" variant="ghost" className={`editor-photo-upload editor-${kind}-upload`} aria-label={label} onClick={onClick}><Plus size={24} aria-hidden="true" /><span>사진 추가</span></Button>
}
