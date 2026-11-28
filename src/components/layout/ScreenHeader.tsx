import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import './screen-header.css'

type BackNavigationProps = { to?: string; onClick?: () => void; label: string; disabled?: boolean; iconOnly?: boolean; className?: string }
type ScreenHeaderProps = {
  title?: string
  subtitle?: ReactNode
  back?: { to: string; label: string } | { onClick: () => void; label: string; disabled?: boolean }
  leading?: ReactNode
  actions?: ReactNode
  align?: 'start' | 'center'
  className?: string
}

export function BackNavigation({ to, onClick, label, disabled = false, iconOnly = false, className = '' }: BackNavigationProps) {
  const classes = `${iconOnly ? 'icon-button' : 'screen-back-link action-feedback'} ${className}`.trim()
  const arrow = <ArrowLeft size={24} aria-hidden="true" />
  const content = iconOnly ? arrow : <><span className="screen-back-icon">{arrow}</span><span className="screen-back-text">{label}</span></>
  if (to) return <Link to={to} className={classes} aria-label={label} title={iconOnly ? label : undefined} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : undefined} onClick={event => { if (disabled) event.preventDefault() }}>{content}</Link>
  if (iconOnly) return <Button type="button" variant="ghost" size="icon" className={classes} aria-label={label} title={label} disabled={disabled} onClick={onClick}>{content}</Button>
  return <button type="button" className={classes} aria-label={label} disabled={disabled} onClick={onClick}>{content}</button>
}

export function ScreenHeader({ title, subtitle, back, leading, actions, align = 'start', className = '' }: ScreenHeaderProps) {
  return <header className={`screen-header ${align === 'center' ? 'screen-header-centered' : ''} ${className}`.trim()}>
    <div className="screen-header-leading">{back ? <BackNavigation {...back} iconOnly /> : leading}</div>
    {(title || subtitle) && <div className="screen-header-copy">{title && <strong className="screen-header-title" title={title}>{title}</strong>}{subtitle && <div className="screen-header-subtitle" title={typeof subtitle === 'string' ? subtitle : undefined}>{subtitle}</div>}</div>}
    {actions && <div className="screen-header-actions">{actions}</div>}
  </header>
}
