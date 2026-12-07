<p align="center">
  <img src="./public/images/mascot/firstpages-mascot-600.png" width="104" alt="첫장 하트 마스코트">
</p>

<h1 align="center">첫장 · Firstpage</h1>

<p align="center"><strong>두 사람의 시작을 담은 모바일 청첩장</strong></p>

<p align="center">
  <a href="https://firstpages.site">서비스 열기</a>
</p>

첫장(Firstpage)의 프론트엔드 저장소

React와 TypeScript를 기반으로 청첩장 제작부터 하객에게 전달하는 과정까지 구현했어요.

## 프로젝트 소개

누구나 쉽고 편하게 자신만의 모바일 청첩장을 만들 수 있도록 첫장을 시작했어요.

마음에 드는 디자인을 고르고, 두 사람의 사진과 예식 정보를 담아 청첩장을 완성할 수 있어요.

청첩장 제작과 공유는 물론, 하객의 참석 응답과 축하 메시지까지 한곳에서 관리할 수 있도록 구성했어요.

PC와 모바일 어디서든 편하게 청첩장을 만들고, 하객은 별도의 로그인 없이 예식 정보를 확인하고 응답할 수 있어요.

## 주요 기능

### 청첩장 디자인 선택

| 시작 화면 | 템플릿 목록 | 템플릿 상세 |
| :---: | :---: | :---: |
| <img width="240" alt="시작 화면" src="https://github.com/user-attachments/assets/ed90fee3-06c1-41c6-8469-a58df9ac1f21" /> | <img width="240" alt="템플릿 목록" src="https://github.com/user-attachments/assets/492bbe88-a5fc-4f02-928d-640f659f2bee" /> | <img width="240" alt="템플릿 상세" src="https://github.com/user-attachments/assets/dd5ad5b9-1f38-4d9c-99a5-1ebbf8432cf3" /> |

### 나만의 청첩장 제작

| 내 청첩장 | 청첩장 편집기 |
| :---: | :---: |
| 이미지 추가 예정 | 이미지 추가 예정 |
| 봉투 형태의 카드에서 내가 만든 청첩장을 확인하고 관리해요 | 사진과 예식 정보를 담고, 원하는 디자인과 글꼴을 선택해 청첩장을 완성해요 |

<!-- 추가 캡처: my-invitations.jpg, editor-mobile.jpg — docs/readme/에 저장 후 해당 셀에 이미지 삽입 -->

편집하는 순간에도 완성될 모습을 바로 확인할 수 있도록 실시간 미리보기를 구현했어요.

PC에서는 입력 영역과 미리보기를 나란히 배치해 화면을 오가지 않고 편집할 수 있어요.

<!-- PC 편집기 캡처 후 삽입: <img src="./docs/readme/editor.jpg" width="960" alt="입력 영역과 실시간 미리보기가 나란히 배치된 PC 편집기"> -->

### 청첩장 샘플

사진과 예식 정보가 담긴 완성 샘플을 통해 청첩장을 만들기 전에 디자인을 확인할 수 있어요.

| 하트 노트 | 페이퍼 커버 |
| :---: | :---: |
| <img src="./docs/readme/heart-note.jpg" width="240" alt="하트 노트 청첩장 샘플"> | <img src="./docs/readme/paper-cover.jpg" width="240" alt="페이퍼 커버 청첩장 샘플"> |

### 청첩장 공개와 공유

| 공개 청첩장 | 공유 |
| :---: | :---: |
| 이미지 추가 예정 | 이미지 추가 예정 |
| 로그인 없이 예식 일정과 장소를 확인하고, 전화 연결과 계좌 복사도 이용할 수 있어요 | 카카오톡, 링크, QR 코드로 소중한 사람들에게 청첩장을 전달해요 |

<!-- 추가 캡처: invitation.jpg, share.jpg — docs/readme/에 저장 후 해당 셀에 이미지 삽입 -->

### 참석 응답과 축하 메시지

| 참석 응답 | 방명록 |
| :---: | :---: |
| 이미지 추가 예정 | 이미지 추가 예정 |
| 이름과 참석 여부, 신랑 측·신부 측을 선택해 응답해요 | 두 사람에게 전하고 싶은 축하 메시지를 남기고 다른 하객의 메시지도 확인할 수 있어요 |

<!-- 추가 캡처: guest-response.jpg, guest-message.jpg — docs/readme/에 저장 후 해당 셀에 이미지 삽입 -->

### 하객 응답 관리

| 참석 응답 관리 | 방명록 관리 |
| :---: | :---: |
| 이미지 추가 예정 | 이미지 추가 예정 |
| 참석·불참 여부와 신랑·신부 측 참석 통계를 한눈에 확인해요 | 하객이 남긴 축하 메시지를 확인하고 개별 메시지를 관리할 수 있어요 |

<!-- 추가 캡처: responses.jpg, guestbook.jpg — docs/readme/에 저장 후 해당 셀에 이미지 삽입 -->

## 기술 스택

| 기술 | 사용 목적 |
| --- | --- |
| ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | 컴포넌트 기반 UI 구성과 타입 안정성 |
| ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) | 개발 환경 구성과 프로덕션 빌드 |
| ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | 페이지 라우팅과 화면 이동 |
| ![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white) ![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square&logo=axios&logoColor=white) | 서버 상태 관리와 API 통신 |
| ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=flat-square&logo=reacthookform&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-408AFF?style=flat-square&logo=zod&logoColor=white) | 폼 상태 관리와 입력값 검증 |
| ![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white) ![Base UI](https://img.shields.io/badge/Base_UI-000000?style=flat-square) | 디자인 토큰, 반응형 스타일과 공통 UI 구성 |
| ![Motion](https://img.shields.io/badge/Motion-FFF42B?style=flat-square&logo=framer&logoColor=black) ![Lucide](https://img.shields.io/badge/Lucide-F56565?style=flat-square&logo=lucide&logoColor=white) | 화면 인터랙션과 아이콘 |
| ![Kakao SDK](https://img.shields.io/badge/Kakao_JavaScript_SDK-FFCD00?style=flat-square&logo=kakao&logoColor=black) | 지도 표시와 카카오톡 공유 |
| ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white) | 프론트엔드 배포 |

## 폴더 구조

기능별로 코드를 분리하고, 여러 화면에서 사용하는 컴포넌트와 로직은 공통 영역에서 관리해요.

```text
├── public/               # 이미지·글꼴 등 정적 리소스
├── src/
│   ├── app/              # 라우팅과 앱 설정
│   ├── components/       # 공통 UI·레이아웃·브랜드 컴포넌트
│   ├── features/         # 기능별 화면·로직·API
│   │   ├── account/      # 내 청첩장·계정·응답 관리
│   │   ├── auth/         # 로그인과 인증 상태 관리
│   │   ├── editor/       # 청첩장 편집과 미리보기
│   │   ├── invitation/   # 청첩장 렌더링
│   │   ├── invitations/  # 청첩장 데이터·API·검증
│   │   ├── responses/    # 하객 참석 응답과 방명록
│   │   └── templates/    # 템플릿 목록과 디자인 정의
│   ├── hooks/            # 공통 React 훅
│   ├── lib/              # API 클라이언트와 공통 유틸리티
│   ├── pages/            # 라우트별 페이지
│   └── styles/           # 디자인 토큰과 공통 스타일
└── api/                  # 공유 미리보기 메타데이터 함수
```

## 커밋 컨벤션

| Type | Description |
| :--- | :--- |
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 및 오류 수정 |
| `refactor` | 코드 구조 개선 |
| `style` | 코드 포맷팅 및 컨벤션 수정 |
| `design` | UI 디자인 수정 |
| `test` | 테스트 코드 추가 및 수정 |
| `docs` | 문서 작성 및 수정 |
| `comment` | 주석 추가 및 수정 |
| `remove` | 파일 및 코드 삭제 |
| `rename` | 파일 이름 및 경로 변경 |
| `chore` | 빌드 설정 및 의존성 관리 |
| `release` | 버전 릴리스 및 배포 |
| `hotfix` | 운영 환경 긴급 오류 수정 |

`{type}: {description} [#{issue_number}]`

예시: `feat: 청첩장 편집 기능 구현 [#12]`
