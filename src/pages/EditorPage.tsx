import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useStudio } from '@/app/store'
import { InvitationEditor } from '@/features/editor/InvitationEditor'
import { invitationsApi } from '@/features/invitations/api'
import { LoadingPage } from './SystemPages'

export default function EditorPage() {
  const { id = '' } = useParams()
  const { user } = useStudio()
  const detail = useQuery({
    queryKey: ['invitation-detail', user?.id, id],
    queryFn: () => invitationsApi.getDetail(id, user?.id),
    enabled: Boolean(user && /^\d+$/.test(id)),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })

  if (!user) return <main className="mobile-wrapper editor-unavailable"><h1>로그인하고 이어서 만들어요</h1><p>내 청첩장은 로그인한 소유자만 편집할 수 있어요.</p><Link to={`/login?${new URLSearchParams({ next: `/editor/${encodeURIComponent(id)}` })}`}>로그인하기</Link></main>
  if (detail.isLoading || (detail.isFetching && !detail.isFetchedAfterMount)) return <LoadingPage />
  if (!detail.data) return <main className="mobile-wrapper editor-unavailable"><h1>청첩장을 열 수 없어요</h1><p>편집 링크를 확인하거나 다시 시도해 주세요.</p>{detail.isError && <button className="button secondary" type="button" onClick={() => void detail.refetch()}>다시 시도</button>}<Link to="/invitations">내 청첩장으로</Link></main>
  return <InvitationEditor key={`${user.id}:${id}`} invitation={detail.data} />
}
