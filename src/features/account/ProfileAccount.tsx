import { BookOpen, ChevronRight, FileText, LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useStudio } from '@/app/store'
import { logoutSession } from '@/features/auth/session'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Button } from '@/components/ui/button'
import { PageHeading } from '@/components/layout/PageHeading'
import { AccountPrompt } from './AccountPrompt'
import { accountPolicies } from './account-policies'
import './account.css'

export function ProfileAccount() {
  const { user, notify } = useStudio()
  const navigate = useNavigate()
  const [guideOpen, setGuideOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failedProfileImage, setFailedProfileImage] = useState<string>()
  const heading = <PageHeading title="마이페이지" />
  if (!user) return <div className="profile-page page-content">{heading}<AccountPrompt next="/account" headingLevel="h2" /></div>

  async function endSession() {
    if (pending) return
    setPending(true)
    try {
      await logoutSession()
      navigate('/', { replace: true })
      notify('로그아웃했어요')
    } catch {
      notify('로그아웃을 다시 시도해 주세요', 'error')
    } finally {
      setPending(false)
    }
  }

  return <div className="profile-page page-content">
    {heading}
    <section className="profile-intro"><span className="profile-avatar">
      {user.profileImageUrl && user.profileImageUrl !== failedProfileImage
        ? <img key={user.profileImageUrl} src={user.profileImageUrl} alt="" referrerPolicy="no-referrer"
            onError={event => setFailedProfileImage(event.currentTarget.getAttribute('src') ?? undefined)} />
        : <UserRound size={27} strokeWidth={1.2} aria-hidden="true" />}
    </span><div><h2>{user.name}<small>님</small></h2><p>카카오 계정으로 로그인 했어요</p></div></section>
    <section className="profile-section">
      <h2>고객센터</h2>
      <div className="account-menu-list">
        <button type="button" onClick={() => setGuideOpen(true)}><BookOpen size={19} /><span>이용 안내</span><ChevronRight size={16} /></button>
        <button type="button" onClick={() => void endSession()} disabled={pending} aria-busy={pending || undefined}><LogOut size={19} /><span>로그아웃</span><ChevronRight size={16} /></button>
      </div>
    </section>
    <section className="profile-section"><h2>약관 및 정책</h2><div className="account-menu-list"><Link to={accountPolicies.terms.path}><FileText size={19} /><span>{accountPolicies.terms.title}</span><ChevronRight size={16} /></Link><Link to={accountPolicies.privacy.path}><ShieldCheck size={19} /><span>{accountPolicies.privacy.title}</span><ChevronRight size={16} /></Link></div></section>
    <div className="profile-bottom">
      <span>첫장 · Firstpage</span>
      <Link to={accountPolicies.withdrawal.path}>{accountPolicies.withdrawal.title}</Link>
    </div>

    <BottomSheet open={guideOpen} onOpenChange={setGuideOpen} title="첫장 이용 안내" footer={<Button onClick={() => setGuideOpen(false)}>확인했어요</Button>}>
      <ol className="account-guide" role="list">
        <li><h3>디자인을 골라 청첩장을 만들어요</h3><p>홈에서 ‘샘플 보기’로 디자인을 확인한 뒤 ‘이 디자인으로 만들기’를 눌러요.</p></li>
        <li><h3>예식 정보와 사진을 채워요</h3><p>이름, 예식 일시와 장소를 입력하고 사진을 더해요. 저장한 내용은 ‘내 청첩장’에서 이어서 편집할 수 있어요.</p></li>
        <li><h3>청첩장을 공개하고 공유해요</h3><p>필수 항목을 저장한 뒤 카드의 더보기에서 ‘공개하기’를 눌러요. 공개 후 링크나 QR 코드로 공유할 수 있어요.</p></li>
        <li><h3>축하 메시지와 참석 응답을 확인해요</h3><p>방명록과 참석 여부 기능을 켜고 공개해요. 하객이 남긴 내용은 카드의 더보기에서 확인할 수 있어요.</p></li>
        <li><h3>공개한 내용을 바꾸거나 숨겨요</h3><p>저장한 수정 사항은 ‘변경 내용 공개하기’로 반영해요. ‘비공개로 전환하기’를 누르면 작성본을 보관한 채 공개를 멈출 수 있어요.</p></li>
      </ol>
    </BottomSheet>
  </div>
}
