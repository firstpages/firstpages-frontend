import { useId, type FocusEventHandler, type HTMLInputTypeAttribute, type InputHTMLAttributes } from 'react'
import { Input } from './input'
import { Textarea } from './textarea'

export interface TextFieldProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'name' | 'autoComplete' | 'disabled' | 'readOnly' | 'inputMode' | 'aria-label' | 'aria-describedby'> {
  label: string
  value: string
  onChange?: (value: string) => void
  id?: string
  type?: HTMLInputTypeAttribute
  maxLength?: number
  multiline?: boolean
  required?: boolean
  placeholder?: string
  error?: string
  onBlur?: () => void
  onFocus?: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>
  className?: string
  showCount?: boolean
}

/** Labels stay visible; help is reserved for actionable input errors. */
export function TextField({ label, value, onChange, id: providedId, type = 'text', maxLength, multiline = false, required, placeholder, error, onBlur, onFocus, className = '', showCount = maxLength !== undefined, 'aria-describedby': describedBy, ...props }: TextFieldProps) {
  const generatedId = useId()
  const id = providedId ?? generatedId
  const count = showCount && maxLength !== undefined && !error
  const description = [describedBy, error ? `${id}-error` : '', count ? `${id}-count` : ''].filter(Boolean).join(' ') || undefined
  const control = { ...props, id, value, maxLength, placeholder, onBlur, onFocus, 'aria-required': required || undefined, 'aria-invalid': !!error, 'aria-describedby': description }
  return <div className={`text-field ${multiline ? 'text-field-multiline' : 'text-field-line'} ${className}`} data-invalid={error ? '' : undefined}>
    <div className="text-field-heading"><label htmlFor={id}>{label}</label></div>
    {multiline
      ? <Textarea {...control} onChange={event => onChange?.(event.target.value)} />
      : <Input {...control} type={type} onChange={event => onChange?.(event.target.value)} />}
    {(error || count) && <div className="text-field-footer">
      {error && <p id={`${id}-error`} className="text-field-error" role="status">{error}</p>}
      {count && <span id={`${id}-count`} className="text-field-count">{value.length}/{maxLength}</span>}
    </div>}
  </div>
}
