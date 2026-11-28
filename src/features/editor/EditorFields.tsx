import { useId, type ReactNode } from 'react'
import { TextField, type TextFieldProps } from '@/components/ui/text-field'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Plus, Trash2 } from 'lucide-react'
import './editor-fields.css'

export function Field(props: TextFieldProps) {
  return <TextField {...props} className="editor-field" />
}

export function ToggleRow({ title, description, checked, onChange }: { title: string; description?: string; checked: boolean; onChange: (value: boolean) => void }) {
  const id = useId()
  return <div className="editor-toggle-row">
    <div className="editor-group-heading">
      <h2><label htmlFor={id}>{title}</label></h2>
      {description && <p>{description}</p>}
    </div>
    <Switch id={id} className="editor-switch" checked={checked} onCheckedChange={onChange} aria-label={title} />
  </div>
}

export function SectionHeading({ title, description }: { title: string; description: string }) {
  return <div className="editor-section-heading"><h1>{title}</h1><p>{description}</p></div>
}

export function FormGroup({ title, description, children }: { title?: string; description?: ReactNode; children: ReactNode }) {
  return <section className="editor-form-group">{title && <div className="editor-group-heading"><h2>{title}</h2>{description && <p>{description}</p>}</div>}{children}</section>
}

export function AddButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <Button type="button" variant="secondary" className="editor-add-button" onClick={onClick} disabled={disabled}><Plus size={20} />{children}</Button>
}

export function EditorDeleteButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return <Button type="button" variant="ghost" size="icon" className="icon-button icon-button-small-icon" aria-label={label} onClick={onClick} disabled={disabled}><Trash2 size={20} /></Button>
}

export function RequiredNotice({ enabled, error }: { enabled: boolean; error?: string }) {
  return enabled && error ? <p className="editor-required-notice" data-invalid="" role="status">{error}</p> : null
}
