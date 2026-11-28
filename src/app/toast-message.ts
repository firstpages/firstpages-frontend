import type { NotificationTone } from './notifications'

const MAX_TOAST_LENGTH = 24
const summaries: readonly [RegExp, string][] = [
  [/저장 내용을.*읽지|데모 저장 내용을|저장 내용을.*불러오지/, '저장 내용을 불러오지 못했어요'],
  [/저장 공간|저장 권한|quota|localStorage/i, '브라우저 저장 공간을 확인해 주세요'],
  [/(?:인증|로그인).*만료/, '카카오로 다시 로그인해 주세요'],
  [/동의.*변경/, '새로고침 후 동의를 확인해 주세요'],
  [/접근할 수 없|소유권/, '청첩장 접근 권한을 확인해 주세요'],
  [/다른 화면에서 먼저|다른 곳에서 먼저|최신 내용을 다시 불러/, '최신 내용을 다시 불러와 주세요'],
  [/더 이상 선택할 수 없는 디자인|사용할 수 없는 디자인/, '다른 디자인을 선택해 주세요'],
  [/신랑 측 또는 신부 측 중/, '신랑 측 또는 신부 측을 골라주세요'],
  [/Network Error|Failed to fetch|네트워크|인터넷 연결/i, '인터넷 연결을 확인해 주세요'],
]

/** Summarize known errors; never clip a sentence or expose a raw server response. */
export function toToastMessage(message: string, tone: NotificationTone): string {
  const text = message.replace(/\s+/g, ' ').trim().replace(/[.!?。！？]+$/u, '')
  if (!text) return ''
  const retry = text.match(/(\d+)초 (?:후|뒤).*다시 시도/)
  if (retry && Number.isSafeInteger(Number(retry[1]))) {
    const summary = `${Number(retry[1])}초 후 다시 시도해 주세요`
    if (Array.from(summary).length <= MAX_TOAST_LENGTH) return summary
  }
  for (const [pattern, summary] of summaries) {
    if (pattern.test(text)) return summary
  }
  const fallback = tone === 'error' ? '잠시 후 다시 시도해 주세요' : tone === 'success' ? '요청을 완료했어요' : '화면의 안내를 확인해 주세요'
  if (tone === 'error' && (text.startsWith('[') || text.startsWith('{') || /(?:Type|Syntax|Reference|Zod|Axios)Error|Request failed with status code/i.test(text) || !/[가-힣]/u.test(text))) return fallback
  // A complete first sentence can stand alone; additional explanation belongs in the form or modal.
  const sentence = text.split(/[.!?。！？](?:\s|$)/u, 1)[0]
  return Array.from(sentence).length <= MAX_TOAST_LENGTH ? sentence : fallback
}
