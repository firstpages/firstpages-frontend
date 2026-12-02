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
  const body = useRef<HTMLDivElement>(null)
  const invitationScroll = useRef<{ top: number; left: number } | null>(null)
  const presentation = useOverlayPresentation(open, { title, children, footer: action })

  const attachPopup = useCallback((element: HTMLDivElement | null) => {
    popup.current = element
    const viewport = window.visualViewport
    if (!viewport || !element) return
    let viewportFrame = 0
    let focusTimer = 0

    const updateViewport = () => {
      viewportFrame = 0
      element.style.setProperty('--guest-response-viewport-height', `${viewport.height}px`)
      element.style.setProperty('--guest-response-viewport-top', `${viewport.offsetTop}px`)
    }

    const revealFocusedField = () => {
      const scroller = body.current
      const field = document.activeElement
      if (viewport.scale !== 1 || !scroller || !field?.matches('input:not([type="radio"]), textarea') || !scroller.contains(field)) return

      const visible = scroller.getBoundingClientRect()
      const focused = field.getBoundingClientRect()
      const offset = focused.top < visible.top
        ? focused.top - visible.top
        : Math.max(0, Math.min(focused.bottom - visible.bottom, focused.top - visible.top))
      if (offset) scroller.scrollTop += offset
    }

    const scheduleViewportUpdate = () => {
      if (!viewportFrame) viewportFrame = requestAnimationFrame(updateViewport)
      // Let Safari finish positioning the focused input as its keyboard moves.
      window.clearTimeout(focusTimer)
      focusTimer = window.setTimeout(revealFocusedField, 120)
    }

    updateViewport()
    viewport.addEventListener('resize', scheduleViewportUpdate)
    viewport.addEventListener('scroll', scheduleViewportUpdate)
    element.addEventListener('focusin', scheduleViewportUpdate)
    return () => {
      popup.current = null
      cancelAnimationFrame(viewportFrame)
      window.clearTimeout(focusTimer)
      viewport.removeEventListener('resize', scheduleViewportUpdate)
      viewport.removeEventListener('scroll', scheduleViewportUpdate)
      element.removeEventListener('focusin', scheduleViewportUpdate)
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
          <div ref={body} className="guest-response-screen-body" role="region" aria-label="작성 내용" tabIndex={0}>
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
