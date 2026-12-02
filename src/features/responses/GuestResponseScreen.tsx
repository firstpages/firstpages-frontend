import { useCallback, useRef, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Dialog } from '@base-ui/react/dialog'
import { Button } from '@/components/ui/button'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { useOverlayPresentation } from '@/components/ui/use-overlay-presentation'
import './responses.css'

type GuestResponseScreenProps = {
  title: string
  triggerLabel: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete: (open: boolean) => void
  pending: boolean
  children: ReactNode
  action?: ReactNode
}

export function GuestResponseScreen({ title, triggerLabel, open, onOpenChange, onOpenChangeComplete, pending, children, action }: GuestResponseScreenProps) {
  const popup = useRef<HTMLDivElement>(null)
  const invitationScroll = useRef<{ top: number; left: number } | null>(null)
  const presentation = useOverlayPresentation(open, { title, children, footer: action })

  const attachPopup = useCallback((element: HTMLDivElement | null) => {
    popup.current = element
    const viewport = window.visualViewport
    if (!element || !viewport) return

    let frame = 0
    const resizeBody = () => {
      frame = 0
      if (viewport.scale !== 1) return

      // Keep the screen in place and extend its bottom to the visible edge.
      const height = Math.max(0, viewport.offsetTop + viewport.height - element.getBoundingClientRect().top)
      const value = `${Math.floor(height)}px`
      if (element.style.getPropertyValue('--guest-response-viewport-height') !== value) {
        element.style.setProperty('--guest-response-viewport-height', value)
      }
    }

    const scheduleResize = () => {
      if (!frame) frame = requestAnimationFrame(resizeBody)
    }

    resizeBody()
    viewport.addEventListener('resize', scheduleResize)
    viewport.addEventListener('scroll', scheduleResize)
    window.addEventListener('scroll', scheduleResize)
    return () => {
      popup.current = null
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', scheduleResize)
      viewport.removeEventListener('scroll', scheduleResize)
      window.removeEventListener('scroll', scheduleResize)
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

  return <Dialog.Root modal="trap-focus" open={open} onOpenChange={changeOpen} onOpenChangeComplete={completeOpenChange} disablePointerDismissal>
    <Dialog.Trigger render={<Button className="guest-response-launcher" type="button" />}>{triggerLabel}</Dialog.Trigger>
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
          <div className="guest-response-screen-body" role="region" aria-label="작성 내용" tabIndex={0}>
            {presentation.children}
            <Dialog.Description className="guest-response-note guest-response-privacy-note">
              <CircleAlert size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>제출한 내용은 신랑과 신부만 볼 수 있어요</span>
            </Dialog.Description>
          </div>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}
