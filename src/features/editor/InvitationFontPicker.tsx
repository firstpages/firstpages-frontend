import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { getFontPickerOptions, type fontOptions, type InvitationFontId } from '@/features/templates/fonts'

function FontPreview({ font }: { font: (typeof fontOptions)[number] }) {
  const sample = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = sample.current
    if (!element) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true)
        observer.disconnect()
      }
    }, { root: element.closest('.sheet-body'), rootMargin: '80px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <span ref={sample} className={`editor-font-sample font-${font.category}`} style={{ fontFamily: visible ? font.family : 'var(--font-ui)' }}>함께 걷는 모든 날</span>
}

export function InvitationFontPicker({ value, onSelect }: { value: InvitationFontId; onSelect: (id: InvitationFontId) => void }) {
  // The sheet freezes its props on exit; retain the newly chosen check during that transition.
  const [selection, setSelection] = useState(value)
  const options = getFontPickerOptions(value)

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button')]
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (current < 0) return
    const next = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? (current + 1) % buttons.length
      : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? (current - 1 + buttons.length) % buttons.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null
    if (next === null) return
    event.preventDefault()
    buttons[next].focus()
  }

  return <div className="editor-section-menu editor-font-options" role="group" aria-label="청첩장 글꼴" onKeyDown={moveFocus}>
    {options.map((font, index) => <button key={font.id} type="button" className="action-feedback" aria-label={font.label} aria-pressed={selection === font.id} onClick={() => { setSelection(font.id); onSelect(font.id) }}>
      <span className="editor-section-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <span className="editor-font-copy"><FontPreview font={font} /><span className="editor-font-name">{font.label}</span></span>
      <Check className="editor-font-check" size={20} strokeWidth={2.5} aria-hidden="true" />
    </button>)}
  </div>
}
