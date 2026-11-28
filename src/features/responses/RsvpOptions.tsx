import { useId } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import './rsvp-options.css'

export type RsvpOptionsValue = {
  side: 'GROOM' | 'BRIDE'
  attendance: 'attending' | 'declining'
  companions: number
  meals: number
}

export function RsvpOptions({ value, onChange, disabled = false }: {
  value: RsvpOptionsValue
  onChange: (value: RsvpOptionsValue) => void
  disabled?: boolean
}) {
  const id = useId()
  const maxMeals = value.companions + 1
  const meals = Math.min(value.meals, maxMeals)

  return <>
    <ResponseRadioGroup name={`${id}-side`} label="하객 구분" value={value.side}
      onValueChange={side => onChange({ ...value, side })} disabled={disabled}
      options={[{ value: 'GROOM', label: '신랑 측' }, { value: 'BRIDE', label: '신부 측' }]} />
    <ResponseRadioGroup name={`${id}-attendance`} label="참석 여부" value={value.attendance}
      onValueChange={attendance => onChange({ ...value, attendance })} disabled={disabled}
      options={[{ value: 'attending', label: '참석' }, { value: 'declining', label: '불참' }]} />
    {value.attendance === 'attending' && <>
      <ResponseCount label="동반 인원" hint="본인 제외" value={value.companions} max={Number.MAX_SAFE_INTEGER - 1} disabled={disabled}
        onChange={companions => onChange({ ...value, companions, meals: Math.min(meals, companions + 1) })} />
      <ResponseCount label="식사 인원" hint="본인 포함" value={meals} max={maxMeals} disabled={disabled}
        onChange={count => onChange({ ...value, meals: count })} />
    </>}
  </>
}


function ResponseRadioGroup<Value extends string>({ name, label, value, onValueChange, options, disabled }: {
  name: string
  label: string
  value: Value
  onValueChange: (value: Value) => void
  disabled: boolean
  options: readonly { value: Value; label: string }[]
}) {
  return <div className="response-radio-group" role="radiogroup" aria-labelledby={`${name}-label`}>
    <span id={`${name}-label`}>{label}</span>
    <div className="response-radio-options">
      {options.map(option => <label className="response-radio-option" key={option.value}>
        <span>{option.label}</span>
        <input className="sr-only" type="radio" name={name} value={option.value} disabled={disabled} checked={value === option.value}
          onChange={() => onValueChange(option.value)} />
        <span className="response-radio-check" aria-hidden="true"><Check size={20} strokeWidth={3.5} /></span>
      </label>)}
    </div>
  </div>
}


function ResponseCount({ label, hint, value, max, onChange, disabled }: {
  label: string
  hint: string
  value: number
  max: number
  disabled: boolean
  onChange: (value: number) => void
}) {
  return <div className="response-count-row">
    <div className="response-count-label"><span>{label}</span><small>{hint}</small></div>
    <div className="response-count-control" role="group" aria-label={label}>
      <Button type="button" size="icon" variant="ghost" disabled={disabled || value === 0} aria-label={`${label} 줄이기`} onClick={() => onChange(value - 1)}><Minus aria-hidden="true" /></Button>
      <output aria-label={`현재 ${label}`}>{value}</output>
      <Button type="button" size="icon" variant="ghost" disabled={disabled || value === max} aria-label={`${label} 늘리기`} onClick={() => onChange(value + 1)}><Plus aria-hidden="true" /></Button>
    </div>
  </div>
}
