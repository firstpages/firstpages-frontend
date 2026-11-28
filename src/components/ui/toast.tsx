import { createPortal } from 'react-dom'
import { Check, Info, X } from 'lucide-react'
import type { NotificationTone } from '@/app/notifications'

export interface ToastMessage {
  id: number
  message: string
  tone: NotificationTone
  visible: boolean
}

/** Non-blocking feedback; live regions remain mounted even while a dialog is open. */
export function Toast({ notification }: { notification: ToastMessage | null }) {
  const Icon = notification?.tone === 'error' ? X : notification?.tone === 'info' ? Info : Check
  return createPortal(<div className="toast-portal">
    <div className={`toast-region ${notification?.visible ? 'visible' : ''}`} data-tone={notification?.tone} aria-hidden="true">
      {notification && <><span className="toast-icon"><Icon aria-hidden="true" /></span><span className="toast-message">{notification.message}</span></>}
    </div>
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{notification?.visible && notification.tone !== 'error' && <span key={notification.id}>{notification.message}</span>}</div>
    <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">{notification?.visible && notification.tone === 'error' && <span key={notification.id}>{notification.message}</span>}</div>
  </div>, document.body)
}
