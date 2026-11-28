import type { GuestbookEntry } from '@/features/invitations/types'
import { Inbox, Trash2 } from 'lucide-react'
import { IllustratedEmptyState } from '@/components/ui/illustrated-empty-state'
import './responses.css'

export function GuestbookList({ entries, onDelete }: { entries: GuestbookEntry[]; onDelete: (entry: GuestbookEntry) => void }) {
  return <ul className="guestbook-messages" aria-label="축하 메시지">
    {entries.map(entry => <li key={entry.id} className="guestbook-message">
      <div className="guestbook-message-heading"><strong>{entry.name}</strong><button type="button" className="icon-button guestbook-message-delete" aria-label={`${entry.name}님의 축하 메시지 삭제`} onClick={() => onDelete(entry)}><Trash2 /></button></div>
      <p>{entry.message}</p>
    </li>)}
  </ul>
}

export function GuestbookEmpty() {
  return <IllustratedEmptyState
    className="guestbook-empty"
    art={<Inbox aria-hidden="true" size={40} strokeWidth={1.6} />}
    title="아직 도착한 축하 메시지가 없어요"
    description="하객이 남긴 축하 메시지는 여기에 표시돼요."
  />
}
