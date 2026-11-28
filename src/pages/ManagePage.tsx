import { Navigate, useParams, useSearchParams } from 'react-router'

/** Keep bookmarks to the former tabbed screen pointing at the matching page. */
export default function ManagePage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  return <Navigate to={`/invitations/${encodeURIComponent(id)}/${params.get('tab') === 'guestbook' ? 'guestbook' : 'responses'}`} replace />
}
