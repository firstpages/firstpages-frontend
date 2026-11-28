import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import type { InvitationContent, InvitationPhotoKind, Photo } from '@/features/invitations/types'
import type { PhotoCrop } from '@/features/invitations/photo-crop'
import { InvitationRenderer } from '@/features/invitation/InvitationRenderer'
import { getTemplatePhotoAspectRatio } from '@/features/invitation/template-photo-layout'
import { isTemplateSampleImage } from '@/features/templates/sample-images'
import { Button } from '@/components/ui/button'
import { useOverlayPresentation } from '@/components/ui/use-overlay-presentation'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { PhotoCropper } from './PhotoCropper'

export interface EditorPhotoDraft { photo: Photo; kind: InvitationPhotoKind; targetId: string | null; index: number }

export function EditorPhotoModal({ containerRef, open, draft, content, remaining, onClose, onClosed, onCrop, onConfirm }: {
  containerRef: RefObject<HTMLDivElement | null>
  open: boolean
  draft: EditorPhotoDraft | null
  content: InvitationContent
  remaining: number
  onClose: () => void
  onClosed: () => void
  onCrop: (crop: PhotoCrop) => void
  onConfirm: () => void
}) {
  const launcher = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement | null>(null)
  const body = useRef<HTMLDivElement | null>(null)
  const measureBody = useScrollbarGutter(body, open)
  const [probe, setProbe] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(() => Math.min(430, document.documentElement.clientWidth))
  const [measured, setMeasured] = useState({ key: '', ratio: 0 })
  const [ready, setReady] = useState({ url: '', value: false })
  useEffect(() => {
    if (open) return
    const remember = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, [role=button]') : null
      if (target && !target.closest('.bottom-sheet, .modal-popup, .photo-editor')) launcher.current = target
    }
    document.addEventListener('click', remember, true)
    return () => document.removeEventListener('click', remember, true)
  }, [open])
  const key = `${content.templateId}:${draft?.kind}:${draft?.photo.id}:${draft?.photo.status}:${draft && isTemplateSampleImage(draft.photo.url)}:${draft?.index}:${width}`
  const probeContent = useMemo(() => {
    if (!draft) return content
    if (draft.kind === 'hero') return { ...content, heroPhoto: draft.photo }
    if (draft.kind === 'guestbook') return { ...content, guestbookEnabled: true, guestbookPhoto: draft.photo }
    const gallery = content.gallery.filter(photo => photo.id !== draft.targetId && photo.id !== draft.photo.id)
    gallery.splice(draft.index, 0, draft.photo)
    return { ...content, gallery, galleryEnabled: true }
  }, [content, draft])
  useLayoutEffect(() => {
    const resize = () => setWidth(Math.min(430, document.documentElement.clientWidth))
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  useLayoutEffect(() => {
    if (!open || !draft || !probe) return
    const target = [...probe.querySelectorAll<HTMLElement>('[data-photo-id]')].find(element => element.dataset.photoId === draft.photo.id && (draft.kind !== 'gallery' || element.closest('.inv-gallery')) && (draft.kind !== 'guestbook' || element.closest('.inv-guestbook')))
    if (!target) return
    const measure = () => {
      const style = getComputedStyle(target)
      const frameWidth = Number.parseFloat(style.width)
      const frameHeight = Number.parseFloat(style.height)
      if (frameWidth > 0 && frameHeight > 0) setMeasured(previous => previous.key === key && Math.abs(previous.ratio - frameWidth / frameHeight) < .0001 ? previous : { key, ratio: frameWidth / frameHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(target)
    return () => observer.disconnect()
  }, [open, draft, key, probe])
  const aspectRatio = measured.key === key ? measured.ratio : getTemplatePhotoAspectRatio(content.templateId, draft?.kind ?? 'hero', draft?.index ?? 0)
  const canConfirm = !!draft && draft.photo.status === 'ready' && ready.url === draft.photo.url && ready.value
  // The closing snapshot compares element identities between local renders.
  const cropper = useMemo(() => draft && <PhotoCropper key={`${draft.photo.id}:${draft.photo.status}`} photo={draft.photo} aspectRatio={aspectRatio} onChange={onCrop} onReady={(url, value) => setReady({ url, value })} />, [draft, aspectRatio, onCrop])
  const footer = useMemo(() => <Button type="button" size="lg" className="photo-editor-confirm" disabled={!canConfirm} onClick={onConfirm}>확인</Button>, [canConfirm, onConfirm])
  const presentation = useOverlayPresentation(open, {
    title: '사진 영역을 맞춰요',
    description: remaining ? `다음 사진 ${remaining}장도 이어서 조정해요.` : undefined,
    children: cropper,
    footer,
  })

  return <DialogPrimitive.Root open={open} onOpenChange={value => { if (!value) onClose() }} onOpenChangeComplete={value => { if (!value) onClosed() }} disablePointerDismissal>
    <DialogPrimitive.Portal container={containerRef} className="photo-editor-portal">
      <DialogPrimitive.Backdrop className="photo-editor-backdrop" />
      <DialogPrimitive.Popup ref={popup} className="photo-editor" initialFocus={() => popup.current?.querySelector<HTMLElement>('.photo-crop-stage') ?? popup.current} finalFocus={() => launcher.current?.isConnected ? launcher.current : document.querySelector<HTMLElement>('.editor-form-scroll .editor-photo-open') ?? true}>
        <DialogPrimitive.Title className="sr-only">{presentation.title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">사각형에 맞춰 사진의 위치와 크기를 조정해요. 확인을 누르면 반영돼요.</DialogPrimitive.Description>
        <ScreenHeader className="photo-editor-header" title={presentation.title} subtitle={presentation.description} align="center" actions={<Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="사진 영역 조정 닫기" onClick={onClose}><X size={24} aria-hidden="true" /></Button>} />
        <div ref={measureBody} className="photo-editor-body">{presentation.children}</div>
        <footer className="photo-editor-footer"><div className="photo-editor-footer-content">{presentation.footer}</div></footer>
        {open && draft && <div ref={setProbe} className="photo-crop-layout-probe" style={{ width }} aria-hidden="true" inert><InvitationRenderer content={probeContent} mode="preview" /></div>}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
}
