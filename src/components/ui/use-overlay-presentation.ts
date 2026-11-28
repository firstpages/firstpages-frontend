import { useState, type ReactNode } from 'react'

interface OverlayPresentation {
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
}

/** Keep the visible content intact while Base UI finishes the exit transition. */
export function useOverlayPresentation(open: boolean, { title, description, children, footer }: OverlayPresentation): OverlayPresentation {
  const [visible, setVisible] = useState({ title, description, children, footer })
  if (open && (visible.title !== title || visible.description !== description || visible.children !== children || visible.footer !== footer)) {
    setVisible({ title, description, children, footer })
  }
  return open ? { title, description, children, footer } : visible
}
