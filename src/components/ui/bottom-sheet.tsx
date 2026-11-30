import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { ScrollFade } from './scroll-fade'
import { useOverlayPresentation } from './use-overlay-presentation'

interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
  panel?: 'editor' | 'center'
}
export function BottomSheet({ open, onOpenChange, onOpenChangeComplete, title, description, children, footer, className = '', panel = 'center' }: BottomSheetProps) {
  const launcher = useRef<HTMLElement | null>(null)
  const scrollBody = useRef<HTMLDivElement | null>(null)
  const measureScrollBody = useScrollbarGutter(scrollBody, open)
  const presentation = useOverlayPresentation(open, { title, description, children, footer })
  useEffect(() => {
    if (open) return
    const remember = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, [role=button]') : null
      if (target && !target.closest('.bottom-sheet, .modal-popup')) launcher.current = target
    }
    document.addEventListener('click', remember, true)
    return () => document.removeEventListener('click', remember, true)
  }, [open])
  const [viewport, setViewport] = useState(() => {
    const visual = window.visualViewport
    return { height: visual?.height ?? window.innerHeight, bottom: Math.max(0, window.innerHeight - ((visual?.height ?? window.innerHeight) + (visual?.offsetTop ?? 0))) }
  })
  useEffect(() => {
    const vv = window.visualViewport
    const update = () => setViewport({ height: vv?.height ?? window.innerHeight, bottom: Math.max(0, window.innerHeight - ((vv?.height ?? window.innerHeight) + (vv?.offsetTop ?? 0))) })
    vv?.addEventListener('resize', update); vv?.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    return () => { vv?.removeEventListener('resize', update); vv?.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])
  const dragStart = useRef<{ id: number; y: number } | null>(null)
  const [dragOffset, setDragOffset] = useState<number | null>(null)

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = { id: event.pointerId, y: event.clientY }
    setDragOffset(0)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current
    if (start?.id !== event.pointerId) return
    setDragOffset(Math.max(0, event.clientY - start.y))
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current
    if (start?.id !== event.pointerId) return
    dragStart.current = null
    setDragOffset(null)
    if (event.type === 'pointerup' && event.clientY - start.y >= 72) onOpenChange(false)
  }

  const availableHeight = Math.max(0, viewport.height - 24)
  const maxHeight = Math.min(640, viewport.height < 560 ? availableHeight : window.innerHeight * 0.72, availableHeight)
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="sheet-backdrop" />
      <DialogPrimitive.Popup className={`bottom-sheet sheet-${panel} ${className}`} data-compact={viewport.height < 500 ? '' : undefined} data-dragging={dragOffset !== null ? '' : undefined} style={{ maxHeight, bottom: viewport.bottom + 12, translate: dragOffset === null ? undefined : `0 ${dragOffset}px` }} finalFocus={() => document.querySelector('.modal-popup[data-open]') ? false : launcher.current?.isConnected ? launcher.current : true}>
        <div className="sheet-handle" aria-hidden="true" onPointerDown={startDrag} onPointerMove={moveDrag}
          onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} />
        <header className="sheet-header">
          <div><DialogPrimitive.Title className="sheet-title">{presentation.title}</DialogPrimitive.Title>{presentation.description && <DialogPrimitive.Description className="sheet-description">{presentation.description}</DialogPrimitive.Description>}</div>
          <button className="icon-button sheet-close" onClick={() => onOpenChange(false)} aria-label="닫기"><X size={24} strokeWidth={1.6} /></button>
        </header>
        <div className="sheet-body-region"><div ref={measureScrollBody} className="sheet-body">{presentation.children}</div><ScrollFade targetRef={scrollBody} enabled={open} /></div>
        {presentation.footer && <footer className="sheet-footer">{presentation.footer}</footer>}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
}
