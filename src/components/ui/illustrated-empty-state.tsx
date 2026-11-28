import type { ReactNode } from 'react'
import './illustrated-empty-state.css'

interface IllustratedEmptyStateProps {
  image?: string
  imageAlt?: string
  art?: ReactNode
  title: string
  description: string
  className?: string
}

export function IllustratedEmptyState({ image, imageAlt, art, title, description, className = '' }: IllustratedEmptyStateProps) {
  return <div className={`illustrated-empty-state ${className}`}>
    {art ?? (image && <img src={image} width={1254} height={1254} alt={imageAlt ?? ''} loading="lazy" />)}
    <h3>{title}</h3>
    <p>{description}</p>
  </div>
}
