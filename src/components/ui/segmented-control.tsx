import type { CSSProperties, HTMLAttributes } from 'react'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Radio } from '@base-ui/react/radio'
import './segmented-control.css'

interface SegmentedControlProps<Value extends string> extends Pick<HTMLAttributes<HTMLDivElement>, 'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> {
  name: string
  value: Value | ''
  onValueChange: (value: Value) => void
  options: readonly { value: Value; label: string; disabled?: boolean }[]
  required?: boolean
  disabled?: boolean
}

/** A single-choice control that also supports an initially unanswered form. */
export function SegmentedControl<Value extends string>({ name, value, onValueChange, options, required, disabled, ...props }: SegmentedControlProps<Value>) {
  const selectedIndex = options.findIndex(option => option.value === value)
  const style = { '--segmented-option-count': Math.max(1, options.length), '--segmented-selected-index': Math.max(0, selectedIndex) } as CSSProperties
  return <RadioGroup<Value | null> {...props} className="segmented-control" style={style} name={name} value={value || null} onValueChange={next => { if (next !== null) onValueChange(next) }} required={required} disabled={disabled}>
    <span className="segmented-control-indicator" aria-hidden="true" data-visible={selectedIndex >= 0 ? '' : undefined} />
    {options.map(option => <Radio.Root key={option.value} className="segmented-control-item" value={option.value} disabled={option.disabled}>{option.label}</Radio.Root>)}
  </RadioGroup>
}
