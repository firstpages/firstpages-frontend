import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import './skeleton.css'

export function Skeleton({ className, sequence, style, ...props }: ComponentProps<'span'> & { sequence?: number }) {
  const motionStyle = sequence === undefined ? style : { '--skeleton-index': sequence, ...style } as CSSProperties
  return <span {...props} className={cn('skeleton', className)} style={motionStyle} aria-hidden="true" />
}
