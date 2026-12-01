import { useCallback, useRef, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Button } from '@/components/ui/button'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { useOverlayPresentation } from '@/components/ui/use-overlay-presentation'
import './responses.css'

type GuestResponseScreenProps = {
  title: string
  description?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete: (open: boolean) => void
  pending: boolean
  children: ReactNode
  action?: ReactNode
}

export function GuestResponseScreen({ title, description, open, onOpenChange, onOpenChangeComplete, pending, children, action }: GuestResponseScreenProps) {
  const popup = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const invitationScroll = useRef<{ top: number; left: number } | null>(null)
  const presentation = useOverlayPresentation(open, { title, description, children, footer: action })

  const attachPopup = useCallback((element: HTMLDivElement | null) => {
    popup.current = element
    const viewport = window.visualViewport
    if (!viewport || !element) return
    const update = () => {
      element.style.setProperty('--guest-response-viewport-height', `${viewport.height}px`)
      element.style.setProperty('--guest-response-viewport-top', `${viewport.offsetTop}px`)
    }
    const resize = () => {
      update()
      const scroller = body.current
      const field = document.activeElement
      if (!scroller || !field?.matches('input, textarea') || !scroller.contains(field)) return
      const visible = scroller.getBoundingClientRect()
      const focused = field.getBoundingClientRect()
      if (focused.top < visible.top) scroller.scrollTop += focused.top - visible.top
      else if (focused.bottom > visible.bottom) {
        scroller.scrollTop += Math.min(focused.bottom - visible.bottom, focused.top - visible.top)
      }
    }
    update()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', update)
    return () => {
      popup.current = null
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  function changeOpen(next: boolean) {
    if (next) invitationScroll.current = { top: window.scrollY, left: window.scrollX }
    onOpenChange(next)
  }

  function completeOpenChange(next: boolean) {
    if (!next && invitationScroll.current) {
      const position = invitationScroll.current
      invitationScroll.current = null
      requestAnimationFrame(() => {
        if (!invitationScroll.current && (window.scrollY !== position.top || window.scrollX !== position.left)) {
          window.scrollTo({ ...position, behavior: 'instant' })
        }
      })
    }
    onOpenChangeComplete(next)
  }

  return <Dialog.Root open={open} onOpenChange={changeOpen} onOpenChangeComplete={completeOpenChange} disablePointerDismissal>
    <Dialog.Trigger render={<Button className="guest-response-launcher" type="button" />}>{title}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="guest-response-screen-backdrop" />
      <Dialog.Popup ref={attachPopup} className="guest-response-screen" initialFocus={popup}>
        <div className="guest-response-screen-frame">
          <Dialog.Title className="sr-only">{presentation.title}</Dialog.Title>
          <ScreenHeader title={presentation.title} align="center" className="guest-response-screen-header" actions={presentation.footer} back={{
            label: '청첩장으로 돌아가기',
            onClick: () => onOpenChange(false),
            disabled: pending,
          }} />
          <div ref={body} className="guest-response-screen-body" role="region" aria-label="작성 내용" tabIndex={0}>
            {presentation.description && <Dialog.Description className="guest-response-screen-description">{presentation.description}</Dialog.Description>}
            {presentation.children}
          </div>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}
