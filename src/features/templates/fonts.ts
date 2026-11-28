interface InvitationFontOption {
  id: string
  label: string
  family: string
  description: string
  category: 'serif' | 'sans' | 'handwriting'
}

/** Includes retired choices so saved invitations retain their original fonts. */
export const fontOptions = [
  { id: 'serif', label: '나눔명조', family: '"Nanum Myeongjo", "AppleMyungjo", serif', description: '단정한 획으로 전하는 클래식한 초대', category: 'serif' },
  { id: 'sans', label: '프리텐다드', family: '"Pretendard Variable", Pretendard, sans-serif', description: '군더더기 없이 또렷한 현대적인 고딕', category: 'sans' },
  { id: 'handwriting', label: '나눔손글씨 펜', family: '"Nanum Pen Script", "Nanum Myeongjo", cursive', description: '직접 써 내려간 듯 다정한 손편지', category: 'handwriting' },
  { id: 'gowun-batang', label: '고운바탕', family: '"Gowun Batang", "Nanum Myeongjo", serif', description: '연필로 정성껏 쓴 듯 부드러운 명조', category: 'serif' },
  { id: 'noto-serif-kr', label: '노토 세리프', family: '"Noto Serif KR", "Nanum Myeongjo", serif', description: '섬세한 굵기 대비가 아름다운 정통 명조', category: 'serif' },
  { id: 'nanum-gothic', label: '나눔고딕', family: '"Nanum Gothic", "Pretendard Variable", sans-serif', description: '편안하고 친숙하게 읽히는 맑은 고딕', category: 'sans' },
  { id: 'nanum-brush', label: '나눔손글씨 붓', family: '"Nanum Brush Script", "Nanum Myeongjo", cursive', description: '여백 사이로 번지는 차분한 붓의 온기', category: 'handwriting' },
  { id: 'cafe24-oneprettynight', label: '카페24 고운밤', family: '"Cafe24 Oneprettynight", "Nanum Myeongjo", serif', description: '고요한 밤처럼 부드러운 손편지', category: 'handwriting' },
  { id: 'nanum-gangbujangnimce', label: '나눔손글씨 강부장님체', family: '"Nanum GangBuJangNimCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-dahaengce', label: '나눔손글씨 다행체', family: '"Nanum DaHaengCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-miraenamu', label: '나눔손글씨 미래나무', family: '"Nanum MiRaeNaMu", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-garamyeonggoc', label: '나눔손글씨 가람연꽃', family: '"Nanum GaRamYeonGgoc", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-garmaesgeur', label: '나눔손글씨 갈맷글', family: '"Nanum GarMaesGeur", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-ggocnaeeum', label: '나눔손글씨 꽃내음', family: '"Nanum GgocNaeEum", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-ggeuteumeorice', label: '나눔손글씨 끄트머리체', family: '"Nanum GgeuTeuMeoRiCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-dareuigwedo', label: '나눔손글씨 달의궤도', family: '"Nanum DarEuiGweDo", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-dunggeuninyeon', label: '나눔손글씨 둥근인연', family: '"Nanum DungGeunInYeon", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-masissneunce', label: '나눔손글씨 맛있는체', family: '"Nanum MasIssNeunCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-beodeunamu', label: '나눔손글씨 버드나무', family: '"Nanum BeoDeuNaMu", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-buggeugseong', label: '나눔손글씨 북극성', family: '"Nanum BugGeugSeong", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-seongsirce', label: '나눔손글씨 성실체', family: '"Nanum SeongSirCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-somice', label: '나눔손글씨 소미체', family: '"Nanum SoMiCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-sonpyeonjice', label: '나눔손글씨 손편지체', family: '"Nanum SonPyeonJiCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-areumdeuriggocnamu', label: '나눔손글씨 아름드리 꽃나무', family: '"Nanum AReumDeuRiGgocNaMu", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-abbaeuiyeonaepyeonji', label: '나눔손글씨 아빠의 연애편지', family: '"Nanum ABbaEuiYeonAePyeonJi", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-yeonjice', label: '나눔손글씨 연지체', family: '"Nanum YeonJiCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-oeharmeonigeurssi', label: '나눔손글씨 외할머니글씨', family: '"Nanum OeHarMeoNiGeurSsi", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-ceorpirgeurssi', label: '나눔손글씨 철필글씨', family: '"Nanum CeorPirGeurSsi", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-hanyunce', label: '나눔손글씨 한윤체', family: '"Nanum HanYunCe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'nanum-hyeogice', label: '나눔손글씨 혁이체', family: '"Nanum HyeogICe", "Nanum Myeongjo", serif', description: '각자의 마음이 담긴 나눔손글씨', category: 'handwriting' },
  { id: 'songam-ihyeongsik', label: '송암 이형식', family: '"Songam Ihyeongsik", "Nanum Myeongjo", serif', description: '붓의 결이 살아 있는 손글씨', category: 'handwriting' },
  { id: 'cafe24-shiningstar', label: '카페24 빛나는별', family: '"Cafe24 Shiningstar", "Nanum Myeongjo", serif', description: '별빛처럼 자유로운 손글씨', category: 'handwriting' },
  { id: 'chosun-gulim', label: '조선굴림체', family: '"Chosun Gulim", "Nanum Gothic", sans-serif', description: '조선일보의 부드럽고 또렷한 굴림체', category: 'sans' },
  { id: 'lee-seoyun', label: '이서윤체', family: '"LeeSeoyun", "Nanum Myeongjo", cursive', description: '흥국생명의 또박또박 정겨운 손글씨', category: 'handwriting' },
  { id: 'kyobo-handwriting-2025', label: '손글씨 2025 이유빈', family: '"Kyobo Handwriting 2025", "Nanum Myeongjo", cursive', description: '교보문고의 수수하고 정갈한 손글씨', category: 'handwriting' },
] as const satisfies readonly InvitationFontOption[]

export type InvitationFontId = (typeof fontOptions)[number]['id']
export type FontCategory = (typeof fontOptions)[number]['category']

// Current choices; retired IDs remain readable for older saved data.
const selectableFontIds = new Set<InvitationFontId>([
  'serif', 'sans', 'gowun-batang', 'noto-serif-kr',
  'nanum-gothic',
  'cafe24-oneprettynight',
  'chosun-gulim', 'lee-seoyun', 'kyobo-handwriting-2025',
])
export const retiredReviewFontIds = new Set<string>(['kim-jung-chul-script-bold', 'kim-jung-chul-script-light', 'kim-jung-chul-script-regular', 'gamja-flower', 'gowun-dodum'])
const removedFontIds = new Set<InvitationFontId>(['cafe24-shiningstar', 'handwriting', 'nanum-brush'])
const compareFontNames = (a: (typeof fontOptions)[number], b: (typeof fontOptions)[number]) => a.label.localeCompare(b.label, 'ko')

export const selectableFontOptions = fontOptions.filter(font => selectableFontIds.has(font.id)).sort(compareFontNames)

export function getFontPickerOptions(currentFont: InvitationFontId) {
  // Explicitly removed choices stay hidden even when a saved invitation uses them.
  if (selectableFontIds.has(currentFont) || removedFontIds.has(currentFont) || retiredReviewFontIds.has(currentFont)) return selectableFontOptions
  return [...selectableFontOptions, getFontOption(currentFont)].sort(compareFontNames)
}

export function getFontOption(id: string) {
  if (retiredReviewFontIds.has(id)) return fontOptions.find(font => font.id === 'cafe24-oneprettynight')!
  return fontOptions.find((font) => font.id === id) ?? fontOptions[0]
}

export function fontFamily(id: string): string {
  return getFontOption(id).family
}
