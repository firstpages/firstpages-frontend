import { useParams } from 'react-router'
import { GuestbookManagement } from '@/features/account/GuestbookManagement'

export default function GuestbookPage() { const { id = '' } = useParams(); return <GuestbookManagement key={id} invitationId={id} /> }
