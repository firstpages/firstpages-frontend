# 첫장 MVP 컬럼 사전

2026-11-06. [DDL](schema.sql) 기준 **7개 테이블·44개 컬럼**이다. 현재 화면과 저장 동작에 필요한 값만 남겼다. 이름·예식일·사진을 JSON과 개별 컬럼에 이중 저장하지 않는다.

## `users` — 7개 컬럼

카카오 회원과 가입 시 동의 시각.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `id` | `BIGINT NOT NULL AUTO_INCREMENT` | 회원 식별자 |
| `kakao_user_id` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 서버가 확인한 카카오 계정 식별자. 중복 가입 방지 |
| `nickname` | `VARCHAR(30) NOT NULL` | 화면에 표시하고 수정하는 회원 이름 |
| `terms_accepted_at` | `DATETIME(6) NULL` | 현재 가입 흐름에서 확인한 이용약관 동의 시각. 문서 이력은 저장하지 않음 |
| `privacy_accepted_at` | `DATETIME(6) NULL` | 현재 가입 흐름에서 확인한 개인정보 관련 동의 시각 |
| `created_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)` | 가입 시각 |
| `updated_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | 닉네임 등 회원 정보 수정 시각 |

## `templates` — 10개 컬럼

디자인 목록. 실제 레이아웃·팔레트는 기존 프론트 코드에서 관리.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `id` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 기존 프론트의 our-moment 같은 템플릿 ID. 숫자 ID와 코드 중복 제거 |
| `name` | `VARCHAR(60) NOT NULL` | 목록·상세에 표시할 디자인 이름 |
| `subtitle` | `VARCHAR(120) NOT NULL` | 디자인 소개 한 줄 |
| `description` | `VARCHAR(500) NOT NULL` | 상세 설명 |
| `category` | `VARCHAR(32) NOT NULL` | 현재 디자인 필터에 사용할 분류 |
| `tags` | `JSON NOT NULL` | 카드에 표시할 태그 배열 |
| `cover_url` | `VARCHAR(512) NOT NULL` | 관리자가 등록한 미리보기 이미지 주소 또는 정적 경로 |
| `default_font_key` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 새 청첩장에 처음 적용할 글꼴 |
| `is_selectable` | `BOOLEAN NOT NULL DEFAULT TRUE` | 새 제작에서 선택 가능한지. 기존 청첩장 참조는 유지 |
| `sort_order` | `INT NOT NULL DEFAULT 0` | 목록 표시 순서 |

## `template_favorites` — 3개 컬럼

회원이 찜한 디자인.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `user_id` | `BIGINT NOT NULL` | 찜한 회원 |
| `template_id` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 찜한 템플릿 |
| `created_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)` | 최근 찜한 순서로 표시할 시각 |

## `invitations` — 8개 컬럼

청첩장의 소유권·공개 링크·상태.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `id` | `BIGINT NOT NULL AUTO_INCREMENT` | 청첩장 식별자 |
| `owner_id` | `BIGINT NOT NULL` | 수정·관리할 수 있는 회원 |
| `management_title` | `VARCHAR(50) NOT NULL DEFAULT ''` | 내 청첩장 목록에서 사용하는 제목 |
| `public_id` | `CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 서버가 만든 공개 링크용 난수. 공개 여부는 status로 별도 확인 |
| `status` | `VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'DRAFT'` | DRAFT/PUBLISHED/CLOSED. 삭제한 청첩장은 실제 행 삭제 |
| `version` | `INT NOT NULL DEFAULT 0` | 여러 편집 화면의 저장 충돌을 확인하는 값 하나. 변경 이력 아님 |
| `created_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)` | 제작 시작 시각 |
| `updated_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)` | 내 청첩장 최근 수정순 정렬 |

## `invitation_documents` — 5개 컬럼

작성본과 현재 공개본. 청첩장마다 각각 최대 한 행.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `invitation_id` | `BIGINT NOT NULL` | 내용이 속한 청첩장. 별도 문서 숫자 ID는 두지 않음 |
| `kind` | `VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | DRAFT 또는 PUBLISHED |
| `template_id` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 이 작성본/공개본에 선택한 디자인 |
| `font_key` | `VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | 사용자가 선택한 글꼴 |
| `body` | `JSON NOT NULL` | 이름·예식 일시·장소·입력 섹션·사진 배열과 자르기 설정 |

## `rsvp_responses` — 6개 컬럼

하객 참석 응답. 제출만 받고 하객 수정·본인 응답 조회를 제공하지 않는다.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `id` | `BIGINT NOT NULL AUTO_INCREMENT` | 응답 식별자 |
| `invitation_id` | `BIGINT NOT NULL` | 응답받는 청첩장 |
| `name` | `VARCHAR(20) NOT NULL` | 하객 이름 |
| `status` | `VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | ATTENDING 또는 DECLINING |
| `side` | `VARCHAR(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL` | GROOM 또는 BRIDE 중 한쪽 |
| `created_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)` | 제출 시각과 최근 응답순 정렬 |

## `guestbook_entries` — 5개 컬럼

축하 메시지. 같은 이름·내용의 반복 작성을 허용하고 매번 새 글로 저장한다.

| 컬럼 | 타입·기본값·NULL | 필요한 이유 |
| --- | --- | --- |
| `id` | `BIGINT NOT NULL AUTO_INCREMENT` | 방명록 글 식별자 |
| `invitation_id` | `BIGINT NOT NULL` | 방명록이 속한 청첩장 |
| `name` | `VARCHAR(20) NOT NULL` | 작성자가 입력한 하객 이름. 같은 이름 중복 가능 |
| `message` | `VARCHAR(500) NOT NULL` | 축하 메시지. 같은 내용 중복 가능 |
| `created_at` | `DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)` | 작성 시각과 목록 정렬 |

## 본문 JSON

`invitation_documents.body`는 [전체 저장 JSON](examples/invitation-save.request.json)의 `body`와 같다. 이름·예식 일시·장소, 인사말, 대표/갤러리/방명록 사진, 혼주, 연락처, 계좌, 교통, 안내, 인터뷰, 참석 폼 설정, 방명록 표시 설정, 공유 문구를 한 번에 저장한다.

- 관리 제목은 `invitations`, 템플릿과 글꼴은 문서 컬럼에 둔다.
- 사진은 `id`, `storageKey`, `name`, `focalX`, `focalY`, `zoom`을 저장한다. 갤러리 배열 순서가 표시 순서다.
- 실제 이미지 바이트는 S3에 둔다. 프론트의 `url`·`status`는 응답을 만들 때 서버가 채우며 저장 요청에서는 받지 않는다.
- 전화번호와 계좌번호는 문자열로 보존한다. 날짜/시각은 `YYYY-MM-DD`/`HH:mm`, 예식 시간대는 `Asia/Seoul`이다.
- DB CHECK는 JSON 객체 여부만 검사한다. 필수 입력, 최대 갤러리 6장, 문구 길이, 파일 소유권 등은 서버 DTO/서비스에서 검증한다.
- 레거시 브라우저 데모 데이터는 이번 SQL의 이관 대상이 아니다. 프론트의 이전 데이터 호환 처리는 유지한다.

## 남긴 제약조건

카카오 ID·공개 링크·회원별 찜은 UNIQUE로 중복을 막는다. 참석 응답은 기존 행을 찾아 갱신하지 않고 새 행으로 등록한다. 방명록 이름·내용에는 UNIQUE를 두지 않는다. FK는 고아 데이터를 막고 회원/청첩장 삭제 시 소속 데이터를 CASCADE로 함께 지운다. 템플릿은 사용 중이면 삭제하지 않고 선택 불가로 바꾼다.

방명록은 요청 식별자나 삭제 표시를 저장하지 않는다. 매 제출마다 새 행을 INSERT하고, 소유자가 선택한 글은 DELETE로 실제 삭제한다. 하객에게 수정·삭제 기능을 제공하지 않는다.
