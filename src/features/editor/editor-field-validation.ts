import type { InvitationContent } from '@/features/invitations/types'
import { validateContent, type ValidationIssue } from '@/features/invitations/validation'
import { contactPhoneHref } from '@/features/invitation/invitation-contacts'

export type EditorFieldErrors = Record<string, string>

const fieldPaths: Record<string, string> = {
  'basic:managementTitle': 'managementTitle', 'basic:groomName': 'groomName', 'basic:brideName': 'brideName', 'basic:date': 'date', 'basic:time': 'time',
  'venue:venueName': 'venueName', 'venue:hall': 'hall', 'venue:address': 'address', 'photos:greetingTitle': 'greeting.title', 'photos:greetingBody': 'greeting.body',
  'venue:transit': 'transport.transit', 'venue:parking': 'transport.parking', 'venue:shuttle': 'transport.shuttle',
  'rsvp:rsvpTitle': 'rsvp.title', 'rsvp:rsvpDescription': 'rsvp.description',
  'design:shareTitle': 'shareTitle', 'design:shareDescription': 'shareDescription', 'design:templateId': 'templateId', 'design:font': 'font', 'design:accent': 'accent',
}

const groupPaths: Record<string, string> = {
  'photos:gallery': 'gallery', 'venue:notices': 'notices', 'contacts:parents': 'parents',
  'accounts:accounts': 'accounts', 'interview:items': 'interview.items', 'guestbook:guestbookPhoto': 'guestbookPhoto',
}

const invalidAccountNumber = (value: string) => !!value && (!/^[\d -]{5,30}$/.test(value) || !/\d/.test(value))

/** Give each visible editor input its own help message without changing domain validation. */
export function getEditorFieldErrors(content: InvitationContent, publish: boolean, issues: ValidationIssue[] = validateContent(content, publish)): EditorFieldErrors {
  const errors: EditorFieldErrors = {}
  const issueKeys = new Set(issues.map(issue => `${issue.section}:${issue.field}`))
  const hasIssue = (section: string, field: string) => issueKeys.has(`${section}:${field}`)
  const add = (path: string, message: string) => { errors[path] ??= message }
  const maximum = (path: string, value: string, length: number) => {
    if (value.length > length) add(path, `${length}자 이내로 입력해 주세요.`)
  }

  for (const issue of issues) {
    const key = `${issue.section}:${issue.field}`
    const path = fieldPaths[key] ?? groupPaths[key]
    if (path) add(path, issue.message)
  }

  for (const notice of content.notices) {
    const prefix = `notices.${notice.id}`
    if (hasIssue('venue', 'noticeTitle')) maximum(`${prefix}.title`, notice.title, 50)
    if (hasIssue('venue', 'noticeBody')) maximum(`${prefix}.body`, notice.body, 1000)
    if (publish && content.noticesEnabled && hasIssue('venue', notice.id)) {
      if (!notice.title.trim()) add(`${prefix}.title`, '추가 안내의 제목을 입력해 주세요.')
      if (!notice.body.trim()) add(`${prefix}.body`, '추가 안내의 내용을 입력해 주세요.')
    }
  }

  for (const parent of content.parents) {
    if (!hasIssue('contacts', parent.id)) continue
    const prefix = `parents.${parent.id}`
    if (publish && content.parentsEnabled) {
      if (!parent.relation.trim()) add(`${prefix}.relation`, '혼주의 관계를 입력해 주세요.')
      if (!parent.name.trim()) add(`${prefix}.name`, '혼주의 이름을 입력해 주세요.')
    }
    if (parent.phone.trim() && !contactPhoneHref(parent.phone)) add(`${prefix}.phone`, '전화번호 형식을 확인해 주세요.')
  }

  for (const contact of content.contacts) {
    if (!hasIssue('contacts', contact.id) || !contact.phone.trim() || contactPhoneHref(contact.phone)) continue
    const message = '전화번호 형식을 확인해 주세요.'
    add(`contacts.${contact.id}.phone`, message)
    // The editor shows the first contact of each side; a legacy duplicate must not mark that different input.
    if (content.contacts.find(item => item.side === contact.side) === contact) add(`contacts.${contact.side}.phone`, message)
  }

  for (const account of content.accounts) {
    if (!hasIssue('accounts', account.id)) continue
    const prefix = `accounts.${account.id}`
    if (publish && content.accountsEnabled) {
      for (const [field, label] of [['relation', '관계를'], ['bank', '은행을'], ['number', '계좌번호를'], ['holder', '예금주를']] as const) {
        if (!account[field].trim()) add(`${prefix}.${field}`, `${label} 입력해 주세요.`)
      }
    }
    if (invalidAccountNumber(account.number)) add(`${prefix}.number`, '계좌번호는 숫자와 하이픈으로 입력해 주세요.')
  }

  for (const item of content.interview.items) {
    if (!hasIssue('interview', item.id)) continue
    const prefix = `interview.items.${item.id}`
    maximum(`${prefix}.question`, item.question, 100)
    maximum(`${prefix}.groomAnswer`, item.groomAnswer, 1000)
    maximum(`${prefix}.brideAnswer`, item.brideAnswer, 1000)
    if (publish && content.interview.enabled) {
      if (!item.question.trim()) add(`${prefix}.question`, '인터뷰 질문을 입력해 주세요.')
      if (!item.groomAnswer.trim()) add(`${prefix}.groomAnswer`, '신랑 답변을 입력해 주세요.')
      if (!item.brideAnswer.trim()) add(`${prefix}.brideAnswer`, '신부 답변을 입력해 주세요.')
    }
  }

  return errors
}
