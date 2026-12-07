<p align="center">
  <img src="./public/images/mascot/firstpages-mascot-600.png" width="104" alt="첫장 하트 마스코트">
</p>

<h1 align="center">첫장 · Firstpage</h1>

<p align="center"><strong>두 사람의 시작을 담은 모바일 청첩장</strong></p>

<p align="center">
  <a href="https://firstpages.site">서비스 열기</a> ·
  <a href="https://firstpages.site/templates">로그인 없이 디자인 둘러보기</a>
</p>

첫장(Firstpage)의 프론트엔드 저장소입니다. React와 TypeScript를 기반으로 청첩장 제작 화면과 하객용 모바일 청첩장을 구현했습니다.

## 프로젝트 소개

예비부부가 원하는 디자인을 선택하고 사진과 예식 정보를 담아 자신만의 모바일 청첩장을 만들 수 있도록 제작한 프로젝트입니다. 청첩장 작성부터 미리보기, 공유, 참석 응답과 방명록 관리까지 하나의 화면 흐름으로 연결하는 것을 목표로 했습니다.

프론트엔드는 PC와 모바일에서 편집하기 편한 반응형 화면과, 하객이 로그인 없이 예식 정보를 확인하고 응답할 수 있는 모바일 화면으로 구성했습니다.

## 사용 기술

| 기술 | 사용 목적 |
| --- | --- |
| React · TypeScript | 컴포넌트 기반 화면 구성과 데이터 타입 정의 |
| Vite | 개발 서버와 프로덕션 빌드 |
| React Router | 페이지 라우팅과 화면 이동 |
| TanStack Query · Axios | 서버 데이터 조회·캐시와 API 통신 |
| React Hook Form · Zod | 입력 폼 관리와 데이터 검증 |
| CSS · Base UI | 공통 디자인 토큰, 반응형 스타일과 UI 컴포넌트 |
| Motion · Lucide | 화면 인터랙션과 아이콘 |
| Kakao JavaScript SDK | 지도 표시와 카카오톡 공유 |
| Vercel | 프론트엔드 배포 |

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
