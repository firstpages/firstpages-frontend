import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Button } from '@/components/ui/button'
import type { InvitationContent } from '@/features/invitations/types'
import type { ValidationIssue } from '@/features/invitations/validation'
import { editorSections } from './editor-data'

const fieldLabels: Record<string, string> = {
  managementTitle: '관리용 제목', groomName: '신랑 이름', brideName: '신부 이름', date: '예식 날짜', time: '시작 시간',
  venueName: '예식장 이름', hall: '홀·층', address: '예식장 주소', greetingTitle: '인사말 제목', greetingBody: '인사말',
  transit: '대중교통 안내', parking: '주차 안내', shuttle: '셔틀 안내', noticeTitle: '추가 안내 제목', noticeBody: '추가 안내 내용',
  rsvpTitle: '참석 여부 제목', rsvpDescription: '참석 여부 안내', shareTitle: '공유 제목', shareDescription: '공유 설명',
}

function issueText(issue: ValidationIssue, content: InvitationContent) {
  const account = content.accounts.find(item => item.id === issue.field)
  if (issue.section === 'accounts' && account) {
    const index = content.accounts.filter(item => item.side === account.side).findIndex(item => item.id === account.id) + 1
    return `${account.side === 'groom' ? '신랑' : '신부'} 측 계좌 ${index}: ${issue.message}`
  }
  const person = [...content.parents, ...content.contacts].find(item => item.id === issue.field)
  if (issue.section === 'contacts' && person) {
    const group = content.parents.includes(person) ? content.parents : content.contacts
    const index = group.filter(item => item.side === person.side).findIndex(item => item.id === person.id) + 1
    return `${person.side === 'groom' ? '신랑' : '신부'} 측 ${content.parents.includes(person) ? '혼주' : '연락처'} ${index}: ${issue.message}`
  }
  const question = content.interview.items.findIndex(item => item.id === issue.field)
  if (issue.section === 'interview' && question >= 0) return `질문 ${question + 1}: ${issue.message}`
  const notice = content.notices.findIndex(item => item.id === issue.field)
  if (issue.section === 'venue' && notice >= 0) return `추가 안내 ${notice + 1}: ${issue.message}`
  return /^\d+자 이내/.test(issue.message) && fieldLabels[issue.field] ? `${fieldLabels[issue.field]}: ${issue.message}` : issue.message
}

export function EditorValidationSheet({ open, onOpenChange, issues, content, publish }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  issues: ValidationIssue[]
  content: InvitationContent
  publish: boolean
}) {
  const groups = editorSections.map(section => ({ ...section, issues: issues.filter(issue => issue.section === section.id) })).filter(group => group.issues.length > 0)
  return <BottomSheet open={open} onOpenChange={onOpenChange} title={publish ? '공개할 내용을 확인해 주세요' : '입력 내용을 확인해 주세요'} panel="editor" footer={<Button type="button" onClick={() => onOpenChange(false)}>확인했어요</Button>}>
    <div className="editor-validation-guide">
      <p className="editor-validation-intro">{publish ? '공개에 필요한 필수 항목과 표시를 켠 항목을 모두 작성해 주세요.' : '입력한 내용의 형식을 확인한 뒤 저장해 주세요.'}<br />작성한 내용은 그대로 유지돼요.</p>
      <ol className="editor-validation-groups">{groups.map((group, index) => <li key={group.id}><span className="editor-validation-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><section><h3>{group.label}</h3><ul>{group.issues.map((issue, issueIndex) => <li key={`${issue.field}-${issueIndex}`}>{issueText(issue, content)}</li>)}</ul></section></li>)}</ol>
    </div>
  </BottomSheet>
}
