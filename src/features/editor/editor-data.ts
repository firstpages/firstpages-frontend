export const newId = () => crypto.randomUUID()
export type SectionId = 'basic' | 'photos' | 'venue' | 'contacts' | 'accounts' | 'interview' | 'rsvp' | 'guestbook' | 'design'
export const editorSections: { id: SectionId; label: string; description: string }[] = [
  { id: 'basic', label: '기본 정보', description: '두 사람의 이름과 예식 날짜' },
  { id: 'photos', label: '사진·인사말', description: '소중한 순간과 초대의 마음' },
  { id: 'venue', label: '예식장·교통', description: '예식장 위치와 오시는 길' },
  { id: 'contacts', label: '혼주·연락처', description: '함께 초대하는 가족과 연락처' },
  { id: 'accounts', label: '축의금 계좌', description: '마음을 전하는 방법' },
  { id: 'interview', label: 'Q&A 인터뷰', description: '두 사람이 직접 쓰는 이야기' },
  { id: 'rsvp', label: '참석 여부', description: '하객의 참석 여부 응답' },
  { id: 'guestbook', label: '방명록', description: '하객이 남기는 축하 메시지' },
  { id: 'design', label: '글꼴·공유', description: '글꼴과 공유 문구' },
]
