import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { useOverlayPresentation } from './use-overlay-presentation'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'

interface ModalPopupProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
}

/** Decisions and actionable content that need explicit attention in the center of the screen. */
export function ModalPopup({ open, onOpenChange, onOpenChangeComplete, title, description, children, footer, className = '' }: ModalPopupProps) {
  const launcher = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement | null>(null)
  const body = useRef<HTMLDivElement | null>(null)
  const bodyId = useId()
  const presentation = useOverlayPresentation(open, { title, description, children, footer })
  const measureBody = useScrollbarGutter(body, open && Boolean(presentation.children))
  useEffect(() => {
    if (open) return
    const remember = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, [role=button]') : null
      if (target && !target.closest('.bottom-sheet, .modal-popup')) launcher.current = target
    }
    document.addEventListener('click', remember, true)
    return () => document.removeEventListener('click', remember, true)
  }, [open])

  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} disablePointerDismissal>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="modal-popup-backdrop" />
      <DialogPrimitive.Popup ref={popup} className={`modal-popup ${className}`} {...(!presentation.description && presentation.children ? { 'aria-describedby': bodyId } : {})} initialFocus={popup} finalFocus={() => {
        const nextPopup = document.querySelector('.modal-popup[data-open]')
        if (nextPopup && nextPopup !== popup.current) return false
        return launcher.current?.isConnected ? launcher.current : true
      }}>
        <header className="modal-popup-header"><DialogPrimitive.Title className="modal-popup-title">{presentation.title}</DialogPrimitive.Title>{presentation.description && <DialogPrimitive.Description className="modal-popup-description">{presentation.description}</DialogPrimitive.Description>}</header>
        {presentation.children && <div ref={measureBody} id={bodyId} className="modal-popup-body">{presentation.children}</div>}
        {presentation.footer && <footer className="modal-popup-actions">{presentation.footer}</footer>}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
}
