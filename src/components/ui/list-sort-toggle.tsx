import { ArrowUpDown } from 'lucide-react'
import './list-sort-toggle.css'

export function ListSortToggle({ label, nextLabel, onToggle }: { label: string; nextLabel: string; onToggle: () => void }) {
  return <button type="button" className="chip list-sort-toggle" onClick={onToggle} aria-label={`현재 ${label}, ${nextLabel}으로 정렬 변경`}>
    <span aria-live="polite" aria-atomic="true">{label}</span>
    <ArrowUpDown aria-hidden="true" />
  </button>
}
