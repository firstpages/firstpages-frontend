import type { ReactNode } from 'react'
import './page-heading.css'

export function PageHeading({ title, subtitle, titleId, meta }: { title: string; subtitle?: string; titleId?: string; meta?: ReactNode }) {
  return <header className="page-title-header">
    {subtitle && <p className="page-title-subtitle">{subtitle}</p>}
    <div className="page-title-row"><h1 id={titleId}>{title}</h1>{meta && <div className="page-title-meta">{meta}</div>}</div>
  </header>
}
