import type { RefObject } from 'react'
import { useScrollBoundary } from '@/hooks/use-scroll-boundary'

interface ScrollFadeProps {
  targetRef?: RefObject<HTMLElement | null>
  enabled?: boolean
  className?: string
}

export function ScrollFade({ targetRef, enabled = true, className = '' }: ScrollFadeProps) {
  const hasMore = useScrollBoundary(targetRef, enabled)
  return <div aria-hidden="true" className={`scroll-fade ${className}`} data-visible={hasMore ? '' : undefined} />
}
