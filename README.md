# 첫장 · Firstpage

React + TypeScript + Vite로 구현한 모바일 청첩장 프론트엔드예요. 템플릿 목록·상세·샘플과 하객용 공개본은 비회원도 볼 수 있어요. 청첩장 생성·편집·공개에는 카카오 로그인 후 서버에서 확인된 회원 세션이 필요해요.

## 실행과 검증

```sh
npm ci
npm run dev
npm run build
npm run lint
npm test
```

디자인을 선택하면 서버가 빈 작성본을 생성해요. 내 청첩장은 서버가 반환한 작성본 목록과 공개 상태를 표시해요. 편집기의 저장은 작성본 전체를 갱신하고, 새 사진이 있으면 `fileRef`로 연결한 멀티파트 요청을 사용해요. 관리용 제목이 비어 있으면 목록에 ‘임시 제목’을 표시해요. 하객에게 보여줄 내용을 변경하려면 저장 후 내 청첩장 메뉴에서 공개를 실행해요.

샘플 보기에는 서버 상세 응답의 `previewBody`를 사용해요. 대표 이미지와 샘플에 사용하는 [투명 컬러 일러스트](public/images/template-samples/color-transparent-v1/README.md)는 앱에 정적 파일로 포함돼요. 새 청첩장에는 사용자가 선택한 사진을 담아요.

사진의 표시 URL은 백엔드 조회 연동에 의존해요. 닉네임 등록·변경, 탈퇴, 청첩장 비공개 전환·삭제, 참석 응답, 방명록은 대응 API가 연결되면 사용할 수 있어요.

모든 활성·보관 템플릿은 `#FFFFFF` 바탕에 무채색 백색지 질감(`/images/paper/white-cotton.jpg`)을 공통으로 사용해요. 아이보리·회색 바탕색 없이 공통430px·12% 강도의 미세한 종이 결만 남겨요. 표지·본문·축소 표지·포토 레터 정보 영역에 함께 적용하고 사진·글자·버튼을 가리지 않아요. 1024px 이상 PC 양옆 그림자는 유지해요. 사진 견본도 정확히 등록된 URL만 `contain`으로 표시하고 사용자 사진의 자르기·초점·확대는 유지해요.

페이퍼 커버의 임시 검수 배경과 하트 노트에는 사용자 제공 백색 종이(`/images/paper/paper-cover-review-v1.png`)를385px로 사용해요. 질감 강도는 페이퍼 커버70%, 하트 노트35%이며 바탕은 모두 흰색이에요.

## 화면

| URL | 기능 |
| --- | --- |
| `/` | 비로그인 시작 화면 / 로그인 후 디자인 탐색·필터·정렬 |
| `/templates` | 비회원도 볼 수 있는 디자인 목록 |
| `/templates/:id` | 디자인 상세와 제작 시작 |
| `/templates/:id/sample` | 전체 청첩장 샘플 |
| `/login` | 카카오로 시작하기. 자사 로그인·별도 회원가입·계정 찾기 없음 |
| `/auth/callback` | `/api/users/me` 확인 후 닉네임이 있는 회원은 메인, 없는 회원은 가입 준비로 이동. 인증 실패·조회 재시도 제공 |
| `/auth/onboarding` | 닉네임 등록 준비 안내 및 상태 재확인 |
| `/invitations` | 편지봉투형 가로 캐러셀, 상태 필터, 더보기의 공개·재공개·공개본 보기·공유 |
| `/editor/:id` | 9개 칩 탭, 커스텀 날짜·시간 선택, 편집, 텍스트 ‘저장’, 실시간 미리보기 |
| `/invitations/:id/responses` | 참석 응답 관리 준비 안내 |
| `/invitations/:id/guestbook` | 방명록 관리 준비 안내 |
| `/invitations/:id/manage?tab=...` | 이전 주소에서 대응하는 참석 응답/방명록 화면으로 이동 |
| `/account` | 서버 회원 정보·로그아웃·도움말 |
| `/i/:publicId` | 제작자 메뉴가 없는 하객용 공개 청첩장 |

## 구조와 상태

- `src/app/`: 라우팅, Query Provider, 알림, 서버 세션과 라우팅 상태
- `src/pages/`: URL 진입과 기능 화면 조합
- `src/features/`: 디자인·카카오 인증/가입 준비·계정·편집기·청첩장·하객 응답
- `src/components/brand/`: 마스코트의 편지봉투와 하트 봉인을 표현한 공통 `BrandSymbol`
- `src/components/ui/`: 기존 Base UI shadcn 컴포넌트와 공용 바텀시트
- `src/components/layout/`: 430px 모바일 래퍼·상단 헤더·하단 내비게이션
- `src/lib/`: HTTP, 복사·날짜 유틸리티, 카카오 SDK 로더
- `src/styles/`: 공통 토큰과 스타일

미리보기와 공개 화면은 같은 `InvitationRenderer`를 사용해요. 하객용 공개 화면은 공개 조회 응답을 렌더링해요. 편집기는 서버의 버전을 보내고 충돌하면 최신 작성본을 불러올 수 있어요.

모든 일반 화면은 최대 430px이며, 편집기는 1024px 이상에서 최대 430px 패널 두 개를 나란히 보여줘요. 바텀시트는 Base UI Dialog의 모달·포커스 관리 위에 핸들, 둥근 표면, 내부 스크롤, 안전 영역과 키보드 대응을 적용했어요. 팝업·시트는 닫힘 전환이 끝날 때까지 내용을 유지해 닫는 순간 다른 창이 나타나지 않게 해요.

대표색은 마스코트의 하트와 어울리는 `#F94F81`이에요. 대표 심볼은 꽃 대신 편지지와 하트 봉인을 사용하고 헤더·시작 화면·favicon에 적용해요. 메인 색상 배경 버튼의 라벨·아이콘은 흰색 `--brand-foreground`를 사용해요. 홈은 공통2열 템플릿 카드, 내 청첩장은 스와이프·마우스 드래그·버튼·키보드를 지원하는 편지봉투형 캐러셀을 사용해요.

새 패키지는 추가하지 않았어요. 기존 React Router, TanStack Query, Base UI, shadcn/ui, Zod, Axios, Lucide를 활용했어요. 청첩장용 한글 폰트 8종과 샘플 이미지는 정적 파일로 포함했어요. [글꼴 목록과 라이선스](docs/fonts.md), [현재 제품 디자인 토큰](docs/design/Firstpage-ProductTokens.md)을 참고해 주세요.

## 외부 연결

`.env.example`을 참고해 `.env.local`을 설정해 주세요. 현재 로컬 백엔드는 `http://localhost:8080`, 프론트는 `http://localhost:5173`을 사용해요. 환경변수를 변경하면 개발 서버를 다시 시작해요. Vite는 5173 포트가 사용 중이면 다른 포트로 자동 변경하지 않아요.

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
VITE_KAKAO_AUTH_URL=http://localhost:8080/oauth2/authorization/kakao
```

| 환경변수 | 용도 |
| --- | --- |
| `VITE_API_BASE_URL` | API 기준 주소. 로컬은 `http://localhost:8080/api`, 미설정 기본값은 `/api`예요. |
| `VITE_KAKAO_MAP_APP_KEY` | 공개 가능한 카카오 **JavaScript 키**. 등록 도메인에서 지도·마커·장소 검색·주소 검색·위치 확인을 사용해요. |
| `VITE_KAKAO_AUTH_URL` | 로컬은 `http://localhost:8080/oauth2/authorization/kakao`. 설정한 주소 그대로 이동하며 서버가 프론트 `/auth/callback`으로 보내요. |

카카오 지도 키가 없으면 지도 미연결 상태와 주소·복사·외부 지도 링크를 보여줘요. 편집기의 장소 검색은 연결 전 안내를 표시하고 더미 장소를 제공하지 않아요. 실제 지도 연동 완료로 표시하지 않아요.

카카오 인증 후 `/api/users/me`로 회원을 확인해요. 회원 요청은 HttpOnly 쿠키를 포함하고, 변경 요청에는 `/api/csrf`로 확인한 토큰을 `X-XSRF-TOKEN` 헤더로 전달해요. Access Token 만료 시 `/api/auth/reissue`를 사용하고, 로그아웃은 `/api/auth/logout`으로 처리해요. 공개 템플릿과 하객용 청첩장은 인증 쿠키 없이 조회해요. [카카오 MVP 인증 안내](docs/auth-kakao-mvp.md)

상세한 구현 정책과 남은 서버 작업은 [구현 안내](docs/implementation.md)에 정리했어요.

## 백엔드 데이터 설계

현재 기능에 맞춰 **7개 테이블·44개 컬럼**으로 줄인 [데이터베이스 설계](docs/backend/database-design-proposal.md)와 [MySQL DDL](docs/backend/schema.sql)을 정리했어요. [컬럼 설명](docs/backend/schema-data-dictionary.md), [API 요청 JSON](docs/backend/api-request-examples.md), [JPA·트랜잭션 메모](docs/backend/jpa-implementation-guide.md), [검증 기록](docs/backend/schema-validation.md)을 함께 확인할 수 있어요. 사진 배치와 청첩장 내용은 JSON으로 저장하고, 별도 동의 이력·템플릿 버전·파일 상태·범용 요청 기록 테이블은 두지 않아요. 해당 문서는 백엔드 데이터 설계 자료예요.

템플릿의 기본 예시10개는 `/images/template-samples/color-transparent-v1/`를 사용해요. 흑백·컬러 예시는 실제 알파 채널이 있는 PNG이며, 기존 불투명 예시 URL은 같은 색상의 투명 버전으로 전환해요. 사용자 업로드 URL·사진 ID·초점·확대는 유지해요.

내 청첩장 봉투는 흰색·옅은 아이보리 SVG에 종이 결만 입혀 흰 화면과 어울리게 표시해요. 레이스·꽃 장식은 제거하고 첨부된 붓터치 하트를 중앙에 표시해요. 대표 사진의 cover·초점·확대와 캐러셀 조작을 유지해요. 대표 아이콘·파비콘·워드마크·선택한 찜하기는 공통 #BF2942을 사용하며 고양이 원본 이미지는 유지해요.
