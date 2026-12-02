import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { Button } from './button'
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
  hideTitle?: boolean
  showCloseButton?: boolean
}

/** Decisions and actionable content that need explicit attention in the center of the screen. */
export function ModalPopup({ open, onOpenChange, onOpenChangeComplete, title, description, children, footer, className = '', hideTitle = false, showCloseButton = false }: ModalPopupProps) {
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
        <header className="modal-popup-header">
          <div className={showCloseButton ? 'modal-popup-title-row' : undefined}>
            <DialogPrimitive.Title className={hideTitle ? 'sr-only' : 'modal-popup-title'}>{presentation.title}</DialogPrimitive.Title>
            {showCloseButton && <DialogPrimitive.Close render={<Button type="button" variant="ghost" size="icon" aria-label="닫기" />}>
              <X size={24} strokeWidth={1.6} aria-hidden="true" />
            </DialogPrimitive.Close>}
          </div>
          {presentation.description && <DialogPrimitive.Description className="modal-popup-description">{presentation.description}</DialogPrimitive.Description>}
        </header>
        {presentation.children && <div ref={measureBody} id={bodyId} className="modal-popup-body">{presentation.children}</div>}
        {presentation.footer && <footer className="modal-popup-actions">{presentation.footer}</footer>}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
}
