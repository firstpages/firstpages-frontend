import { Copy } from 'lucide-react'
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import type { Account } from '@/features/invitations/types'
import './invitation-detail-row.css'
import './invitation-accounts.css'

export function InvitationAccounts({ accounts, onCopy }: { accounts: Account[]; onCopy: (number: string) => void }) {
  return <Accordion className="inv-account-groups inv-reveal-list" multiple={false}>
    {(['groom', 'bride'] as const).map(side => {
      const group = accounts.filter(account => account.side === side)
      return group.length > 0 && <AccordionItem key={side} value={side} className="inv-account-group">
        <AccordionTrigger className="inv-account-toggle">{side === 'groom' ? '신랑' : '신부'} 측 계좌번호</AccordionTrigger>
        <AccordionPanel className="inv-account-content">
          {group.map(account => <div key={account.id} className="inv-detail-row inv-account">
            <div className="inv-detail-row-copy">
              <small className="inv-detail-row-title">{account.relation} {account.holder}</small>
              <div className="inv-detail-row-subtitle"><span>{account.bank}</span><bdi className="inv-detail-row-number inv-account-number" dir="ltr">{account.number}</bdi></div>
            </div>
            <Button type="button" variant="ghost" className="inv-account-copy" aria-label={`${account.holder} 님의 계좌번호 복사`} onClick={() => onCopy(account.number)}><Copy size={16} aria-hidden="true" />복사</Button>
          </div>)}
        </AccordionPanel>
      </AccordionItem>
    })}
  </Accordion>
}
