import { CreateInvitationButton } from '@/features/templates/components/CreateInvitationButton'
import { BottomAction } from '@/components/ui/bottom-action'

export default function CreateInvitationButtonPreviewPage() {
  return <main className="mobile-wrapper screen-frame">
    <div className="content-scroll-region" />
    <BottomAction>
      <CreateInvitationButton pending />
    </BottomAction>
  </main>
}
