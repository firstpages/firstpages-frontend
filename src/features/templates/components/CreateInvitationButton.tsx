import { Button } from '@/components/ui/button'

export function CreateInvitationButton({ pending, onClick }: { pending: boolean; onClick?: () => void }) {
  return <Button type="button" size="lg" className="template-create-button" loadingLabel={pending ? '생성 중' : undefined} onClick={onClick}>
    이 디자인으로 만들기
  </Button>
}
