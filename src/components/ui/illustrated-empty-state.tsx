import type { ReactNode } from 'react'
import './illustrated-empty-state.css'

interface IllustratedEmptyStateProps {
  image?: string
  imageAlt?: string
  art?: ReactNode
  title: string
  description?: string
  headingLevel?: 2 | 3
  action?: ReactNode
  className?: string
}

export function IllustratedEmptyState({ image, imageAlt, art, title, description, headingLevel = 3, action, className = '' }: IllustratedEmptyStateProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return <div className={`illustrated-empty-state ${className}`}>
    {art ?? (image && <img src={image} width={1254} height={1254} alt={imageAlt ?? ''} loading="lazy" />)}
    <Heading>{title}</Heading>
    {description && <p>{description}</p>}
    {action}
  </div>
}
