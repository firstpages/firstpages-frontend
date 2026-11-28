import { useLayoutEffect } from 'react'

/** Extend the invitation paper into the document's reserved scrollbar gutters. */
export function useInvitationPageBackground(background?: string) {
  useLayoutEffect(() => {
    if (!background) return
    const root = document.documentElement
    const previous = root.style.getPropertyValue('--invitation-page-background')
    root.style.setProperty('--invitation-page-background', background)
    return () => {
      if (previous) root.style.setProperty('--invitation-page-background', previous)
      else root.style.removeProperty('--invitation-page-background')
    }
  }, [background])
}
