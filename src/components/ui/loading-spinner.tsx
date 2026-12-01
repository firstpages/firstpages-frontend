import { LoaderCircle } from 'lucide-react'
import './loading-spinner.css'

export function LoadingSpinner() {
  return <LoaderCircle className="loading-spinner" aria-hidden="true" />
}

export function LoadingIndicator({ label, className = '' }: { label?: string; className?: string }) {
  return <div className={`loading-indicator ${className}`} role={label ? 'status' : undefined}>
    <LoadingSpinner />
    {label && <span className="sr-only">{label}</span>}
  </div>
}
