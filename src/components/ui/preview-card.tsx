import type { ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import './preview-card.css'

interface PreviewCardProps {
  to: LinkProps['to']
  title: string
  cover: ReactNode
  action?: ReactNode
  subtitle?: ReactNode
  meta?: ReactNode
  badge?: ReactNode
  badgeTone?: 'brand' | 'success' | 'neutral'
  coverOverlay?: ReactNode
  linkLabel?: string
  state?: LinkProps['state']
  onNavigate?: LinkProps['onClick']
  headingLevel?: 'h2' | 'h3'
  className?: string
}

export function PreviewCard({ to, title, cover, action, subtitle, meta, badge, badgeTone = 'brand', coverOverlay, linkLabel, state, onNavigate, headingLevel: Heading = 'h3', className = '' }: PreviewCardProps) {
  return <article className={`preview-card ${className}`}>
    <div className="preview-card-cover">{cover}{badge && <span className={`preview-card-badge tone-${badgeTone}`}>{badge}</span>}{coverOverlay}</div>
    <div className="preview-card-heading"><Heading className="preview-card-title"><Link to={to} state={state} onClick={onNavigate} className="preview-card-main-link" aria-label={linkLabel || title} title={title}>{title}</Link></Heading>{action && <div className="preview-card-action">{action}</div>}</div>
    {subtitle && <p className="preview-card-subtitle">{subtitle}</p>}
    {meta && <div className="preview-card-meta">{meta}</div>}
  </article>
}

export function PreviewCardGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`preview-card-grid ${className}`}>{children}</div>
}
