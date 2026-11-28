export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}
export function publicUrl(publicId: string) { return `${window.location.origin}/i/${publicId}` }
export function formatDate(date: string) {
  if (!date) return '날짜 미정'
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }).format(new Date(`${date}T12:00:00+09:00`))
}
