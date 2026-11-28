import type { InterviewItem } from './types'

export const INTERVIEW_TITLE = '이야기를 들려드려요'

export function isCompleteInterviewItem(item: InterviewItem) {
  return Boolean(item.question.trim() && item.groomAnswer.trim() && item.brideAnswer.trim())
}
