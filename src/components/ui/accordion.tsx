import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { ChevronDown } from 'lucide-react'
import './accordion.css'

type RootProps = Omit<AccordionPrimitive.Root.Props<string>, 'className'> & { className?: string }
type ItemProps = Omit<AccordionPrimitive.Item.Props, 'className'> & { className?: string }
type TriggerProps = Omit<AccordionPrimitive.Trigger.Props, 'className'> & { className?: string }
type PanelProps = Omit<AccordionPrimitive.Panel.Props, 'className'> & { className?: string }

export function Accordion({ className = '', ...props }: RootProps) {
  return <AccordionPrimitive.Root {...props} className={`accordion ${className}`} />
}

export function AccordionItem({ className = '', ...props }: ItemProps) {
  return <AccordionPrimitive.Item {...props} className={`accordion-item ${className}`} />
}

export function AccordionTrigger({ children, className = '', ...props }: TriggerProps) {
  return <AccordionPrimitive.Header className="accordion-heading">
    <AccordionPrimitive.Trigger {...props} className={`accordion-trigger ${className}`}>
      <span className="accordion-label">{children}</span><ChevronDown className="accordion-chevron" size={20} strokeWidth={1.6} aria-hidden="true" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
}

export function AccordionPanel({ children, className = '', render, ...props }: PanelProps) {
  return <AccordionPrimitive.Panel {...props} render={render ?? ((panelProps, state) => <div {...panelProps} inert={!state.open || undefined} />)} className={`accordion-panel ${className}`}>
    <div className="accordion-panel-inner">{children}</div>
  </AccordionPrimitive.Panel>
}
