import { Phone } from 'lucide-react'
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '@/components/ui/accordion'
import type { InvitationContactGroup } from './invitation-contacts'
import './invitation-detail-row.css'
import './invitation-contacts.css'

export function InvitationContacts({ groups }: { groups: InvitationContactGroup[] }) {
  return <section className="inv-section inv-contacts">
    <p className="inv-eyebrow">소중한 인연을 이어</p>
    <h2>연락하기</h2>
    <Accordion className="inv-contact-groups inv-reveal-list" multiple={false}>
      {groups.map(group => <AccordionItem className="inv-contact-group" key={group.side} value={group.side}>
        <AccordionTrigger className="inv-contact-toggle">{group.side === 'groom' ? '신랑' : '신부'} 측 연락처</AccordionTrigger>
        <AccordionPanel className="inv-contact-content">{group.people.map(person => <div className="inv-detail-row" key={person.id}>
          <div className="inv-detail-row-copy">
            <small className="inv-detail-row-title">{person.relation}</small>
            <div className="inv-detail-row-subtitle">
              <span>{person.name}</span>
              <bdi className="inv-detail-row-number" dir="ltr">{person.phone}</bdi>
            </div>
          </div>
          <a className="icon-button inv-contact-call" href={person.href} aria-label={`${person.relation} ${person.name}에게 전화하기`}><Phone size={16} aria-hidden="true" /></a>
        </div>)}</AccordionPanel>
      </AccordionItem>)}
    </Accordion>
  </section>
}
