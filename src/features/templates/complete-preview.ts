import { INTERVIEW_TITLE } from '@/features/invitations/interview'
import type { InvitationContent } from '@/features/invitations/types'

const sampleParentPhones: Record<string, string> = {
  'parent-1': '010-1386-7259',
  'parent-2': '010-1642-8937',
  'parent-3': '010-1735-6248',
  'parent-4': '010-1927-4638',
}

/** Sample content shared by template previews and the developer's review invitations. */
export function createCompletePreviewContent(source: InvitationContent): InvitationContent {
  const content = structuredClone(source)
  content.greeting.enabled = true
  content.galleryEnabled = true
  content.parentsEnabled = true
  content.parents = content.parents.map(parent => ({ ...parent, phone: sampleParentPhones[parent.id] ?? parent.phone, public: true }))
  content.contactsEnabled = true
  content.contacts = [
    { id: 'complete-groom', side: 'groom', relation: '신랑', name: content.groomName, phone: '010-1428-7365', public: true },
    { id: 'complete-bride', side: 'bride', relation: '신부', name: content.brideName, phone: '010-1573-8246', public: true },
  ]
  content.accountsEnabled = true
  content.accounts = [
    { id: 'complete-account-groom', side: 'groom', relation: '신랑', bank: '카카오뱅크', number: '3333-08-4182763', holder: content.groomName },
    { id: 'complete-account-groom-father', side: 'groom', relation: '아버지', bank: '카카오뱅크', number: '3333-12-6372048', holder: '김영수' },
    { id: 'complete-account-groom-mother', side: 'groom', relation: '어머니', bank: '카카오뱅크', number: '3333-19-7524816', holder: '박미정' },
    { id: 'complete-account-bride', side: 'bride', relation: '신부', bank: '카카오뱅크', number: '3333-21-9361754', holder: content.brideName },
    { id: 'complete-account-bride-father', side: 'bride', relation: '아버지', bank: '카카오뱅크', number: '3333-04-1946827', holder: '이정호' },
    { id: 'complete-account-bride-mother', side: 'bride', relation: '어머니', bank: '카카오뱅크', number: '3333-16-2857394', holder: '최은희' },
  ]
  content.transport.enabled = true
  content.transport.shuttle = '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
  content.noticesEnabled = true
  content.notices = [
    { id: 'complete-notice-meal', title: '식사 안내', body: '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.' },
    { id: 'complete-notice-children', title: '아이와 함께 오시는 분께', body: '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.' },
    { id: 'complete-notice-flowers', title: '마음만으로도 감사해요', body: '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.' },
  ]
  content.interview.enabled = true
  content.interview.title = INTERVIEW_TITLE
  content.interview.items = [
    { id: 'complete-interview-1', question: '우리는 어떻게 처음 만났나요?', groomAnswer: '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.', brideAnswer: '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.' },
    { id: 'complete-interview-2', question: '함께할 때 가장 행복한 순간은 언제인가요?', groomAnswer: '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.', brideAnswer: '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.' },
    { id: 'complete-interview-3', question: '앞으로 어떤 부부가 되고 싶나요?', groomAnswer: '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.', brideAnswer: '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.' },
  ]
  content.rsvp.enabled = true
  content.guestbookEnabled = true
  content.shareTitle = '지훈과 서연의 첫 장에 초대합니다'
  content.shareDescription = '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
  return content
}
