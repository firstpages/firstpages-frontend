/** Display fallback only. Never write this label back to invitation content. */
export function getInvitationDisplayTitle(value: string): string {
  return value.trim() || '임시 제목'
}
