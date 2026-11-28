import { INTERVIEW_TITLE } from '@/features/invitations/interview'
import type { InvitationContent, Template } from '@/features/invitations/types'
import { templatePapers } from './paper'
import { createSamplePhoto, colorSampleImages, type SampleImageId } from './sample-images'
import { createCompletePreviewContent } from './complete-preview'

export const templates: Template[] = [
  { id: 'ever-after', name: '에버 애프터', subtitle: '우리의 가장 자연스러운 순간', description: '여백 사이로 두 사람의 온기를 담아요. 따뜻한 아이보리와 정갈한 세리프가 오래 간직하고 싶은 한 장을 만들어요.', tags: ['미니멀', '사진 중심'], theme: 'minimal', paper: 'ivory', background: templatePapers.ivory.color, accent: '#826c57', palette: { surface: templatePapers.ivory.color, text: '#3F3B36', muted: '#756E65', line: '#E7E3DD', onAccent: '#FFFFFF' }, cover: colorSampleImages.bouquet.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'blooming-day', name: '블루밍 데이', subtitle: '마음이 피어나는 날', description: '한 송이 꽃처럼 다정한 소식. 은은한 꽃 장식과 버건디빛 문구로 설레는 시작을 전해요.', tags: ['플라워', '로맨틱'], theme: 'floral', paper: 'white', background: templatePapers.white.color, accent: '#BF2942', palette: { surface: templatePapers.white.color, text: '#443B3D', muted: '#7B7074', line: '#EBE4E6', onAccent: '#FFFFFF' }, cover: colorSampleImages.weddingWave.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'our-moment', name: '아워 모먼트', subtitle: '영화처럼 기억될 우리', description: '소중한 순간을 크게, 이야기는 담백하게. 사진과 선명한 타이포그래피로 두 사람만의 장면을 보여줘요.', tags: ['사진 중심', '모던'], theme: 'photo', paper: 'white', background: templatePapers.white.color, accent: '#212427', palette: { surface: templatePapers.white.color, text: '#303A35', muted: '#68736D', line: '#E1E6E2', onAccent: '#FFFFFF' }, cover: colorSampleImages.weddingWave.url, active: true, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'dear-you', name: '디어 유', subtitle: '소중한 당신에게 보내는 편지', description: '정성스레 쓴 한 통의 편지. 부드러운 필기체와 담백한 구성으로 고마운 마음을 전해요.', tags: ['손글씨', '미니멀'], theme: 'handwriting', paper: 'ivory', background: templatePapers.ivory.color, accent: '#826c57', palette: { surface: templatePapers.ivory.color, text: '#433C33', muted: '#797064', line: '#E8E2D8', onAccent: '#FFFFFF' }, cover: colorSampleImages.leaningBouquet.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'date-stack', name: '데이트 스택', subtitle: '우리에게 단 하나뿐인 날짜', description: '겹겹이 쌓은 커다란 날짜와 흑백 사진으로, 오래 기억할 하루를 담아요.', tags: ['사진 중심', '미니멀'], theme: 'photo', layout: 'just-one-day', paper: 'white', background: templatePapers.white.color, accent: '#292825', palette: { surface: templatePapers.white.color, text: '#252421', muted: '#77736D', line: '#E5E4E0', onAccent: '#FFFFFF' }, cover: colorSampleImages.bouquet.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'paper-cover', name: '페이퍼 커버', subtitle: '한 권의 이야기처럼', description: '세로로 긴 사진 위에 손글씨와 예식 정보를 흰 글자로 담은 초대예요.', tags: ['미니멀', '사진 중심'], theme: 'minimal', layout: 'cover-b', paper: 'ivory', background: templatePapers.ivory.color, accent: '#231B07', palette: { surface: templatePapers.ivory.color, text: '#342F27', muted: '#776F63', line: '#E7E1D7', onAccent: '#FFFFFF' }, cover: colorSampleImages.bouquet.url, active: true, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'photo-letter', name: '포토 레터', subtitle: '사진 속 우리의 첫날', description: '큰 사진과 간결하게 정돈한 예식 정보로 두 사람의 순간을 전해요.', tags: ['사진 중심', '미니멀'], theme: 'photo', layout: 'photo-backdrop', paper: 'white', background: templatePapers.white.color, accent: '#262626', palette: { surface: templatePapers.white.color, text: '#292929', muted: '#6B6B6B', line: '#E5E5E5', onAccent: '#FFFFFF' }, cover: colorSampleImages.leaningBouquet.url, active: true, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'green-canopy', name: '그린 캐노피', subtitle: '초록빛 아래 맺은 약속', description: '자연 속 사진과 손글씨의 느긋한 호흡을 짙은 초록에 담았어요.', tags: ['사진 중심', '손글씨'], theme: 'photo', layout: 'wide-green-day', paper: 'ivory', background: templatePapers.ivory.color, accent: '#354D37', palette: { surface: templatePapers.ivory.color, text: '#26392B', muted: '#69745F', line: '#E2E7DD', onAccent: '#FFFFFF' }, cover: colorSampleImages.weddingWave.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'quiet-vow', name: '고요한 약속', subtitle: '두 이름이 머무는 여백', description: '두 사람의 이름과 사진이 차분하게 이어지는 클래식한 화보예요.', tags: ['미니멀', '사진 중심'], theme: 'minimal', layout: 'side-by-side', paper: 'ivory', background: templatePapers.ivory.color, accent: '#1C262B', palette: { surface: templatePapers.ivory.color, text: '#383831', muted: '#727366', line: '#E6E4DE', onAccent: '#FFFFFF' }, cover: colorSampleImages.backToBack.url, active: true, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'our-cinema', name: '우리의 영화', subtitle: '가장 오래 상영할 이야기', description: '흰 종이 위 사진과 또렷한 타이포그래피로 완성한 두 사람만의 영화 포스터예요.', tags: ['사진 중심', '모던'], theme: 'photo', layout: 'same-pace', paper: 'white', background: templatePapers.white.color, accent: '#282828', palette: { surface: templatePapers.white.color, text: '#171717', muted: '#737373', line: '#E3E3DF', onAccent: '#FFFFFF' }, cover: colorSampleImages.backToBack.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'sage-frame', name: '세이지 프레임', subtitle: '한 장의 정갈한 약속', description: '흰 종이 위 세이지빛 보더와 사진을 곱게 올린 초대 카드예요.', tags: ['미니멀', '사진 중심'], theme: 'minimal', layout: 'border-card', paper: 'ivory', background: templatePapers.ivory.color, accent: '#1B2116', palette: { surface: templatePapers.ivory.color, text: '#253023', muted: '#677362', line: '#DEE5DB', onAccent: '#FFFFFF' }, cover: colorSampleImages.bobBride.url, active: true, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'panel-poster', name: '파노라마 포스터', subtitle: '우리의 장면을 나란히', description: '세 개의 사진 패널과 넓은 여백으로 같은 순간을 새로운 리듬으로 보여줘요.', tags: ['사진 중심', '모던'], theme: 'photo', layout: 'panel-poster', paper: 'white', background: templatePapers.white.color, accent: '#625A53', palette: { surface: templatePapers.white.color, text: '#302B27', muted: '#81786F', line: '#E7E3DD', onAccent: '#FFFFFF' }, cover: colorSampleImages.backToBack.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'polaroid-note', name: '폴라로이드 노트', subtitle: '살짝 기울어진 다정함', description: '밝은 종이에 테이프로 붙인 듯한 사진과 은은한 세이지 포인트로 소중한 기억을 남겨요.', tags: ['사진 중심', '미니멀'], theme: 'photo', layout: 'slow-and-clear', paper: 'ivory', background: templatePapers.ivory.color, accent: '#627157', palette: { surface: templatePapers.ivory.color, text: '#333B2B', muted: '#6F7767', line: '#E2E6DD', onAccent: '#FFFFFF' }, cover: colorSampleImages.bouquet.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'with-love', name: '위드 러브', subtitle: '사랑을 담아 보내는 첫장', description: '밝은 아이보리와 사진 위 손글씨, 은은한 모브 포인트로 다정한 마음을 전해요.', tags: ['손글씨', '사진 중심'], theme: 'handwriting', layout: 'with-love', paper: 'ivory', background: templatePapers.ivory.color, accent: '#875368', palette: { surface: templatePapers.ivory.color, text: '#3B2832', muted: '#806B77', line: '#E9E1DD', onAccent: '#FFFFFF' }, cover: colorSampleImages.weddingWave.url, active: false, font: 'cafe24-oneprettynight', version: 1 },
  { id: 'heart-note', name: '하트 노트', subtitle: '종이 위에 붙인 작은 사랑', description: '붉은 종이 하트와 한 장의 사진을 종이 위에 붙인 듯한 초대예요. 작은 가운데 소제목과 여백으로 두 사람의 이야기를 차분히 전해요.', tags: ['손글씨', '로맨틱'], theme: 'handwriting', layout: 'heart-note', paper: 'white', background: templatePapers.white.color, accent: '#BF2942', palette: { surface: templatePapers.white.color, text: '#332D2B', muted: '#746A66', line: '#E9E4E1', onAccent: '#FFFFFF' }, cover: colorSampleImages.standingEmbrace.url, active: true, font: 'lee-seoyun', version: 1 },
]
export { fontOptions } from './fonts'
/** Base fixture for generating complete template preview data for the backend. */
export const sampleContent: InvitationContent = {
  managementTitle: '지훈과 서연의 결혼식', groomName: '김지훈', brideName: '이서연', date: '2027-05-22', time: '12:30',
  venueName: '더채플앳청담', hall: '6층 채플홀', address: '서울 강남구 선릉로 757', placeId: 'demo-cheongdam', lat: 37.523402, lng: 127.039139, locationConfirmed: true,
  greeting: { enabled: true, title: '함께 걷는 첫날에 초대해요', body: '서로의 계절이 되어준 두 사람이\n이제 같은 방향으로 걸어가려 합니다.\n\n작은 마음들이 모여 큰 사랑이 된 날,\n소중한 분들과 그 시작을 함께하고 싶습니다.' },
  heroPhoto: createSamplePhoto('bouquet'), gallery: (['backToBack', 'weddingWave', 'openArms', 'casualEmbrace', 'seated', 'cycling'] as const).map(image => createSamplePhoto(image)), galleryEnabled: true,
  parents: [
    { id: 'parent-1', side: 'groom', relation: '아버지', name: '김영수', phone: '', public: false },
    { id: 'parent-2', side: 'groom', relation: '어머니', name: '박미정', phone: '', public: false },
    { id: 'parent-3', side: 'bride', relation: '아버지', name: '이정호', phone: '', public: false },
    { id: 'parent-4', side: 'bride', relation: '어머니', name: '최은희', phone: '', public: false },
  ], parentsEnabled: true, contacts: [], contactsEnabled: false, accounts: [], accountsEnabled: false,
  transport: { enabled: true, transit: '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분', parking: '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.', shuttle: '' },
  notices: [], noticesEnabled: false,
  interview: { enabled: true, title: '두 사람의 이야기', items: [{ id: 'interview-1', question: '우리는 어떻게 처음 만났나요?', groomAnswer: '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.', brideAnswer: '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.' }] },
  rsvp: { enabled: true, title: '참석 여부를 알려주세요', description: '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.' }, guestbookEnabled: true, guestbookPhoto: createSamplePhoto('standingEmbrace', 'sample-guestbook'),
  templateId: 'our-moment', templateVersion: 1, font: 'cafe24-oneprettynight', accent: templates.find(template => template.id === 'our-moment')!.accent, shareTitle: '', shareDescription: '',
}
export function getTemplateSampleContent(template: Template): InvitationContent {
  const content = createCompletePreviewContent(sampleContent)
  const image = (Object.keys(colorSampleImages) as SampleImageId[]).find(key => colorSampleImages[key].url === template.cover)
  const choices = (Object.keys(colorSampleImages) as SampleImageId[]).filter(key => colorSampleImages[key].url !== template.cover)
  const offset = Math.max(0, templates.findIndex(item => item.id === template.id)) * 2 % choices.length
  const ordered = [...choices.slice(offset), ...choices.slice(0, offset)]
  const gallery = ordered.slice(0, 6).map(key => createSamplePhoto(key))
  return {
    ...content, managementTitle: `${template.name} · 지훈과 서연의 결혼식`, templateId: template.id, templateVersion: template.version, font: template.font, accent: template.accent,
    heroPhoto: image ? createSamplePhoto(image, 'sample-main') : content.heroPhoto,
    gallery, guestbookPhoto: createSamplePhoto(ordered[6], 'sample-guestbook'),
  }
}
export function createEmptyContent(templateId: string): InvitationContent {
  const template = templates.find(t => t.id === templateId) ?? templates[0]
  return { ...structuredClone(sampleContent), managementTitle: '', groomName: '', brideName: '', date: '', time: '', venueName: '', hall: '', address: '', placeId: '', lat: null, lng: null, locationConfirmed: false, greeting: { enabled: false, title: '', body: '' }, heroPhoto: null, gallery: [], parents: [], parentsEnabled: false, contacts: [], contactsEnabled: false, accounts: [], accountsEnabled: false, transport: { enabled: false, transit: '', parking: '', shuttle: '' }, interview: { enabled: false, title: INTERVIEW_TITLE, items: [] }, rsvp: { enabled: false, title: '참석 여부를 알려주세요', description: '소중한 분들을 정성껏 모실 수 있도록 참석 여부를 알려주세요.' }, guestbookEnabled: false, guestbookPhoto: null, templateId, templateVersion: template.version, font: template.font, accent: template.accent }
}

export type { Template } from '@/features/invitations/types'
