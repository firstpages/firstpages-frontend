import type { Side } from '@/features/invitations/types'

/** The same examples guide empty fields and the editor's preview. */
export const editorPlaceholders = {
  managementTitle: '지훈과 서연의 5월 결혼식',
  groomName: '김지훈',
  brideName: '이서연',
  date: '2027-05-22',
  time: '12:30',
  venueName: '더채플앳청담',
  hall: '6층 채플홀',
  address: '서울 강남구 선릉로 757',
  greetingTitle: '함께 걷는 첫날에 초대해요',
  greetingBody: '서로의 하루에 따뜻한 쉼이 되어 준 두 사람이\n이제 같은 길을 함께 걸으려 합니다.\n소중한 분들과 그 시작을 나누고 싶습니다.',
  transit: '수인분당선 압구정로데오역 5번 출구에서\n도보 약 10분 거리에 있어요.',
  parking: '예식장 주차장을 이용해 주세요.\n하객은 2시간 무료 주차가 가능해요.',
  shuttle: '예식 당일 가까운 지하철역에서\n예식장까지 셔틀버스를 운행해요.',
  noticeTitle: '식사 안내',
  noticeBody: '예식 후 연회장에서 식사를 준비했어요.\n함께 자리해 주시면 감사하겠습니다.',
  phone: '010-0000-0000',
  bank: '국민은행',
  accountNumber: '000-0000-0000',
  interviewQuestion: '우리는 어떻게 처음 만났나요?',
  groomAnswer: '친구들과 함께한 자리에서 처음 만났어요.\n편안하게 이어지던 대화가 오래 기억에 남았어요.',
  brideAnswer: '작은 이야기도 다정하게 들어주던 모습이 좋았어요.\n그날부터 함께하는 시간이 기다려졌어요.',
  rsvpTitle: '참석 여부를 알려 주세요',
  rsvpDescription: '소중한 분들을 정성껏 모실 수 있도록\n참석 여부를 알려주시면 감사하겠습니다.',
  shareTitle: '지훈과 서연, 결혼합니다',
  shareDescription: '함께 걷는 첫날, 소중한 분들을 초대합니다.',
} as const

export function getParentPlaceholders(side: Side, index: number) {
  const names = side === 'groom' ? ['김영수', '박미정'] : ['이정호', '최은희']
  return { relation: index === 0 ? '아버지' : '어머니', name: names[index % names.length], phone: editorPlaceholders.phone }
}

export function getAccountPlaceholders(side: Side) {
  return {
    relation: side === 'groom' ? '신랑' : '신부',
    bank: editorPlaceholders.bank,
    number: editorPlaceholders.accountNumber,
    holder: side === 'groom' ? editorPlaceholders.groomName : editorPlaceholders.brideName,
  }
}
