import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Toast, type ToastMessage } from '@/components/ui/toast'
import { parseCssDuration } from '@/lib/motion-easing'
import { NotificationContext, type Notify } from './notifications'
import { toToastMessage } from './toast-message'

export function StudioProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const sequence = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const notify = useCallback<Notify>((message, tone = 'success') => {
    const summary = toToastMessage(message, tone)
    if (!summary) return
    clearTimeout(timer.current)
    const id = ++sequence.current
    setToast({ id, message: summary, tone, visible: true })
    const styles = getComputedStyle(document.documentElement)
    const duration = parseCssDuration(styles.getPropertyValue(tone === 'error' ? '--toast-error-duration' : '--toast-duration'))
    timer.current = setTimeout(() => {
      // Retain the last content throughout the fade, including repeated messages.
      setToast(current => current?.id === id ? { ...current, visible: false } : current)
    }, duration)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  return <NotificationContext.Provider value={notify}>{children}<Toast notification={toast} /></NotificationContext.Provider>
}
