<p align="center">
  <img src="./public/images/mascot/firstpages-mascot-600.png" width="104" alt="첫장 하트 마스코트">
</p>

<h1 align="center">첫장 · Firstpage</h1>

<p align="center"><strong>두 사람의 시작을 담은 모바일 청첩장</strong></p>

<p align="center">
  <a href="https://firstpages.site">서비스 열기</a>
</p>

첫장(Firstpage)의 프론트엔드 저장소입니다.

React와 TypeScript를 기반으로 청첩장 제작 화면과 하객용 모바일 청첩장을 구현했습니다.  

## 프로젝트 소개

예비부부가 원하는 디자인을 선택하고 사진과 예식 정보를 담아 자신만의 모바일 청첩장을 만들 수 있도록 제작한 프로젝트입니다.  

청첩장 작성부터 미리보기, 공유, 참석 응답과 방명록 관리까지 하나의 화면 흐름으로 연결하는 것을 목표로 했습니다.  

프론트엔드는 PC와 모바일에서 편집하기 편한 반응형 화면과, 하객이 로그인 없이 예식 정보를 확인하고 응답할 수 있는 모바일 화면으로 구성했습니다.  

## 기술 스택

| 기술 | 사용 목적 |
| --- | --- |
| ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | 컴포넌트 기반 화면 구성과 데이터 타입 정의 |
| ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) | 개발 서버와 프로덕션 빌드 |
| ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | 페이지 라우팅과 화면 이동 |
| ![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white) ![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square&logo=axios&logoColor=white) | 서버 데이터 조회·캐시와 API 통신 |
| ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=flat-square&logo=reacthookform&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-408AFF?style=flat-square&logo=zod&logoColor=white) | 입력 폼 관리와 데이터 검증 |
| ![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white) ![Base UI](https://img.shields.io/badge/Base_UI-000000?style=flat-square) | 공통 디자인 토큰, 반응형 스타일과 UI 컴포넌트 |
| ![Motion](https://img.shields.io/badge/Motion-FFF42B?style=flat-square&logo=framer&logoColor=black) ![Lucide](https://img.shields.io/badge/Lucide-F56565?style=flat-square&logo=lucide&logoColor=white) | 화면 인터랙션과 아이콘 |
| ![Kakao SDK](https://img.shields.io/badge/Kakao_JavaScript_SDK-FFCD00?style=flat-square&logo=kakao&logoColor=black) | 지도 표시와 카카오톡 공유 |
| ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white) | 프론트엔드 배포 |


## 화면 구성

### 시작 화면

카카오 로그인으로 서비스를 시작하는 화면입니다.

> 화면 이미지 추가 예정

<!-- 이미지 추가 위치: <img src="./docs/readme/login.jpg" width="280" alt="첫장 시작 화면과 카카오 로그인 버튼"> -->

### 템플릿 목록과 샘플

여섯 가지 청첩장 디자인을 둘러보고, 완성된 샘플을 확인한 뒤 사용할 템플릿을 선택합니다.

| 템플릿 목록 | 하트 노트 샘플 | 페이퍼 커버 샘플 |
| :---: | :---: | :---: |
| <img src="./docs/readme/templates.jpg" width="240" alt="청첩장 템플릿 목록"> | <img src="./docs/readme/heart-note.jpg" width="240" alt="하트 노트 청첩장 샘플"> | <img src="./docs/readme/paper-cover.jpg" width="240" alt="페이퍼 커버 청첩장 샘플"> |

### 내 청첩장

작성한 청첩장을 봉투 형태의 카드로 확인합니다. 카드를 눌러 편집하거나 관리 메뉴에서 공유·참석 응답·방명록 화면으로 이동합니다.

> 화면 이미지 추가 예정

<!-- 이미지 추가 위치: <img src="./docs/readme/my-invitations.jpg" width="280" alt="봉투 형태의 카드로 구성된 내 청첩장 화면"> -->

### 청첩장 편집기

사진과 예식 정보, 인사말 등을 입력하고 미리보기로 결과를 확인합니다. PC에서는 입력 영역과 미리보기를 나란히 배치하고, 모바일에서는 전체 미리보기를 제공합니다.

> 화면 이미지 추가 예정

<!-- 이미지 추가 위치: <img src="./docs/readme/editor.jpg" width="960" alt="입력 영역과 미리보기가 나란히 배치된 청첩장 편집기"> -->

### 공개 청첩장

하객이 공유 링크로 접속하는 화면입니다. 예식 일정과 장소, 사진을 확인하고 참석 여부와 축하 메시지를 남길 수 있습니다.

> 화면 이미지 추가 예정

<!-- 이미지 추가 위치: <img src="./docs/readme/invitation.jpg" width="280" alt="하객에게 공개되는 모바일 청첩장"> -->

### 참석 응답·방명록 관리

청첩장에 접수된 참석 응답과 통계를 확인하고, 하객이 남긴 축하 메시지를 관리합니다.

> 화면 이미지 추가 예정

<!-- 이미지 추가 위치:
| 참석 응답 관리 | 방명록 관리 |
| :---: | :---: |
| <img src="./docs/readme/responses.jpg" width="280" alt="참석 통계와 응답 목록"> | <img src="./docs/readme/guestbook.jpg" width="280" alt="하객의 축하 메시지를 확인하는 방명록 관리 화면"> |
-->

## 폴더 구조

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
