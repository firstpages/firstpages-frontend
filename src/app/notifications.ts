import { createContext } from 'react'

export type NotificationTone = 'success' | 'error' | 'info'
export type Notify = (message: string, tone?: NotificationTone) => void
export const NotificationContext = createContext<Notify>(() => {})
