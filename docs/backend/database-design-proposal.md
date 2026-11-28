# 첫장 MVP 데이터베이스 설계

2026-11-06. **7개 테이블·44개 컬럼**으로 줄였다. 현재 카카오 회원·디자인 선택/찜·청첩장 작성/공개·참석 응답·방명록에 필요한 데이터만 저장한다. SQL은 새 빈 DB용 설계이며 기존 DB에 실행한 마이그레이션이 아니다.

- [테이블 SQL](schema.sql) · [컬럼 설명](schema-data-dictionary.md)
- [요청 JSON](api-request-examples.md) · [전체 저장 요청](examples/invitation-save.request.json)
- [JPA·트랜잭션](jpa-implementation-guide.md) · [쿼리 예시](examples/queries.sql) · [검증](schema-validation.md)

## 테이블

| 테이블 | 컬럼 수 | 현재 기능 |
| --- | ---: | --- |
| users | 7 | 카카오 회원·닉네임·가입 시 동의 시각 |
| templates | 10 | 디자인 목록·소개·미리보기·기본 글꼴·선택 가능 여부 |
| template_favorites | 3 | 회원별 찜 |
| invitations | 8 | 소유자·관리 제목·공개 링크·공개 상태·저장 충돌 검사 |
| invitation_documents | 5 | 작성본/공개본의 디자인·글꼴·전체 입력 내용 |
| rsvp_responses | 6 | 참석 응답 제출·소유자 조회/집계/삭제 |
| guestbook_entries | 5 | 같은 이름·내용의 반복 작성·소유자 개별 삭제 |

```mermaid
erDiagram
    users ||--o{ invitations : owns
    users ||--o{ template_favorites : favorites
    templates ||--o{ template_favorites : receives
    invitations ||--|{ invitation_documents : contains
    templates ||--o{ invitation_documents : renders
    invitations ||--o{ rsvp_responses : receives
    invitations ||--o{ guestbook_entries : receives
```

## 제거·통합한 것

| 기존 설계 | 이번 결정 |
| --- | --- |
| user_consents | 제거. users에 terms_accepted_at/privacy_accepted_at만 저장 |
| template_versions | 제거. 템플릿 ID로 선택하며 레이아웃·팔레트는 기존 프론트 코드로 관리 |
| media_assets, invitation_media | 제거. 파일은 S3, 사진 ID·저장 키·배치·자르기는 본문 JSON에 저장 |
| idempotency_records | 제거. 가입은 카카오 ID, 찜은 업무 UNIQUE로 처리. 참석 응답·방명록은 새 행 등록 |
| 문서 revision/content_schema_version/template_version | 제거. 현재 내용만 저장하고 구조 변경이 필요하면 그때 이관 |
| 파일 처리 상태·임시/최종 경로·해시·변환 목록·파일 잠금 | 제거. 서버가 검증하고 업로드 완료한 파일만 반환 |
| 회원 탈퇴 상태·청첩장 삭제 상태·삭제 대기 시각 | 제거. 회원/청첩장은 실제 삭제하고 FK CASCADE 적용 |
| 문서 owner_id·별도 문서 ID·중복 이름/예식 일시 컬럼 | 제거. 소유자는 invitations에서 확인하고 내용은 JSON 한 곳에 저장 |
| 템플릿 숫자 ID와 code의 중복 | 제거. 프론트와 같은 문자열 ID 사용 |

약관 개정 이력·템플릿 릴리스 보관·업로드 작업 원장·범용 요청 원장·전체 수정 이력·별도 검색/집계 테이블은 만들지 않는다. 기존 설계의 장래 기능을 새 테이블로 다시 대체하지 않는다.

## 작성·공개

청첩장 생성 시 invitations와 DRAFT 문서를 한 트랜잭션으로 만든다. 문서의 PK는 `(invitation_id, kind)`이며 DRAFT/PUBLISHED 각각 최대 한 행이다.

- 저장: DRAFT만 갱신한다. 공개 중에는 현재 UI처럼 ‘변경 사항 적용’으로 처리한다.
- 공개/변경 적용: 검증한 DRAFT와 정제한 PUBLISHED를 함께 저장하고 상태를 PUBLISHED로 바꾼다.
- 공개 종료: 상태를 CLOSED로 바꾸고 공개 조회를 차단한다. 공개 링크 ID는 유지한다.
- 삭제: invitations 행을 지우면 문서·참석 응답·방명록이 함께 삭제된다.

동시 저장 검사는 invitations.version 하나만 사용한다. 청첩장 행을 FOR UPDATE로 잠근 트랜잭션에서 클라이언트의 expectedVersion을 확인하고, 문서 저장과 함께 1 증가시킨다. 자식만 바뀌는 경우도 동일하다. 이 값은 과거 내용을 보관하는 버전 이력이 아니다.

## 본문과 사진

본문은 기존 `InvitationContent`와 가까운 JSON이다. 관리 제목·템플릿·글꼴은 관계형 컬럼에 두고, 이름·예식 일시·장소·사진·혼주·연락처·계좌·인사말·교통·안내·인터뷰·참석 폼/방명록 표시·공유 문구는 JSON에 둔다. [전체 예시](examples/invitation-save.request.json)

사진은 다음처럼 저장한다. 갤러리 배열 순서가 표시 순서다.

```json
{
  "id": "00000001-1111-4111-8111-111111111111",
  "storageKey": "invitations/301/00000001-1111-4111-8111-111111111111.jpg",
  "name": "대표사진.jpg",
  "focalX": 50,
  "focalY": 42,
  "zoom": 1.2
}
```

1. 회원이 소유한 청첩장에 서버 경유로 업로드한다. 서버가 실제 이미지 형식·크기·치수를 검사한다.
2. 서버가 새 UUID와 `invitations/{invitationId}/{uuid}.jpg` 같은 저장 키를 만들고 S3 업로드 성공 후 반환한다. 같은 키를 덮어쓰지 않는다.
3. 저장 시 현재 청첩장 경로의 파일인지, 실제 존재하는지 확인한다. 요청의 URL·ownerId·파일 완료 상태를 신뢰하지 않는다.
4. 실제 파일은 private S3에 두고 서버의 사진 조회 URL을 반환한다. 회원용 사진 조회는 소유권, 하객용 조회는 공개 상태와 PUBLISHED의 파일 참조를 확인한다. 임의 외부 URL을 대신 읽는 프록시는 만들지 않는다.
5. 작성본에서 사진을 바꿔도 공개본의 JSON과 기존 파일은 유지한다. 입력 섹션별 최대 장수와 초점/확대 범위는 서버에서 검증한다.

작은 프로젝트의 파일 정리는 청첩장 단위로 한다. **작성본에서 빠진 파일은 청첩장 삭제 시 함께 정리**한다. 청첩장 삭제 커밋 후 해당 S3 경로를 정리하고, 실패한 정리는 재시도한다. 누락 복구가 필요하면 DB에 존재하지 않는 청첩장 경로만 다시 정리한다. 파일별 상태 테이블이나 사용 중인 파일의 실시간 GC는 추가하지 않는다.

## 회원·동의·템플릿

카카오 식별자는 검증한 OAuth 결과에서 구하고 UNIQUE로 중복 가입을 막는다. 가입 대기는 기존 Redis 세션을 사용한다. 기존 프론트의 문서 ID/버전 요청은 가입 세션의 현재 문서와 비교하되, 수락 결과는 users의 두 시각에만 저장한다. 과거 문서별 동의·재동의 이력은 이번 범위에 없다. 이는 동의 절차나 정책의 필요 여부를 결정하는 문서가 아니다.

템플릿 ID는 프론트의 `our-moment` 같은 값이다. 코드와 DB 목록을 seed로 맞춘다. 기존 청첩장의 외형을 유지해야 하는 큰 디자인 개편은 새 ID로 등록하고 기존 렌더링을 유지한다. 템플릿을 숨길 때는 is_selectable만 끄고 사용 중인 행을 삭제하지 않는다.

현재 프론트 타입의 templateVersion/accent는 호환용이다. 서버 저장 시 제거하고, 응답 어댑터에서 현재 코드의 메타데이터를 채운다. DB 버전 관리 테이블을 요구하지 않는다. 프론트 런타임과 기존 브라우저 데이터는 이번 작업에서 바꾸지 않는다.

## 하객과 삭제

- 참석 응답은 이름·참석/불참·신랑/신부 한쪽을 받고 매 제출을 새 행으로 저장한다. 하객 수정·본인 응답 조회·브라우저 토큰을 제공하지 않는다. 소유자는 명단 조회·집계·개별 삭제를 할 수 있다. 이름으로 동일 인물을 판별하지 않는다.
- 방명록은 이름·메시지만 입력받으며 하객 수정·삭제를 제공하지 않는다. 같은 사람이 같은 내용을 계속 작성할 수 있고 매 제출마다 새 행으로 저장한다. 제출 ID·중복 검사·방명록 횟수 제한을 두지 않는다.
- 소유자가 방명록을 삭제하면 선택한 행만 실제 삭제한다. 같은 이름·내용의 다른 글은 유지한다. 삭제한 내용도 새로 작성할 수 있다.
- 공개 응답에는 비공개 연락처와 꺼진 섹션을 정제한다. 참석자 목록은 소유자에게만 제공한다. 공개/하객 쓰기는 PUBLISHED와 해당 공개본의 기능 활성화를 확인한다.
- 회원 탈퇴는 회원과 소속 청첩장·찜·하객 데이터를 DB 트랜잭션에서 삭제하고 커밋 후 세션·S3 파일을 정리한다.

정수 내부 ID는 Java Long, HTTP에서는 문자열을 사용한다. version은 Java/JSON의 정수다. 기록 시각은 UTC, 예식 날짜와 시간은 한국 현지 값으로 JSON에 저장한다. 닉네임·하객 이름은 중복 가능하다.
