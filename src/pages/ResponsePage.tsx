import { useParams } from 'react-router'
import { ResponseManagement } from '@/features/account/ResponseManagement'

export default function ResponsePage() {
  const { id = '', responseId } = useParams()
  return <ResponseManagement key={id} invitationId={id} responseId={responseId} />
}
