# 첫장 MVP 요청 JSON

2026-11-06. [7개 테이블 설계](database-design-proposal.md)에 맞춘 계약 제안이다. 인증 API를 제외한 청첩장/업로드 API는 아직 실제 백엔드에 연결하지 않았다. 프론트 코드가 변경되었다는 뜻이 아니다. 아래 API 경로는 `/api` 기준이다.

## 공통

- 회원 식별자는 서버 세션에서 구한다. ownerId, 회원 ID, 카카오 토큰을 저장 본문으로 받지 않는다.
- DB BIGINT ID는 HTTP에서 문자열, 청첩장 expectedVersion은 정수로 주고받는다.
- 쓰기 요청은 기존 세션·CSRF 정책을 적용한다. 하객 참석 응답은 이름·참석 여부·신랑/신부 측만 받고 응답 수정용 식별정보는 발급하지 않는다.
- 본문 DTO는 허용 필드만 받고 검증한다. 프론트의 문자열 길이·필수값·최대 갤러리 6장 규칙을 서버에서도 적용한다.

## 가입·프로필

기존 [인증 계약](../auth-kakao-mvp.md)과 `src/features/auth/api.ts`의 요청 모양은 유지한다.

`POST /auth/registration`

```json
{
  "nickname": "우리의 첫장",
  "consents": [
    { "id": "terms", "version": "current-terms", "accepted": true },
    { "id": "privacy", "version": "current-privacy", "accepted": true }
  ]
}
```

id/version은 서버 가입 세션이 내려준 현재 문서와 비교한다. 필요한 문서가 없으면 consents는 빈 배열이다. 동의 시각은 서버에서 결정해 users에만 저장한다. 별도 동의 이력은 만들지 않는다. 기존 클라이언트의 Idempotency-Key 헤더를 위해 범용 원장을 만들지 않는다. 같은 검증된 카카오 계정으로 이미 가입했다면 기존 회원을 반환하며 UNIQUE 충돌 후 조회는 새 트랜잭션에서 처리한다.

`PATCH /auth/profile`

```json
{ "nickname": "첫장 메이커" }
```

## 제작·찜

`POST /invitations`는 선택 가능한 템플릿으로 청첩장과 빈 DRAFT를 함께 만든다.

```json
{ "templateId": "our-moment" }
```

`PUT /templates/our-moment/favorite`는 추가, `DELETE /templates/our-moment/favorite`는 해제이며 본문이 없다. toggle 명령으로 만들지 않고 원하는 상태를 적용한다. 같은 회원·템플릿의 중복 찜은 PK가 막는다.

## 저장·공개

- `PUT /invitations/301/draft`: 작성본 저장.
- `POST /invitations/301/publish`: 최초 공개 또는 변경 사항 적용.
- 두 요청의 본문은 [전체 저장 JSON](examples/invitation-save.request.json)과 같다.

상위 필드는 expectedVersion, managementTitle, templateId, fontKey, body 다섯 개다. body에는 현재 프론트와 같은 이름·날짜·장소·섹션·사진 필드를 넣는다. 사진은 완료된 업로드의 storageKey를 사용한다.

프론트 `InvitationContent`를 저장 요청으로 변환할 때:

| 프론트 값 | 저장 위치 |
| --- | --- |
| managementTitle | 요청 상위 → invitations.management_title |
| templateId, font | templateId, fontKey → 문서 컬럼 |
| templateVersion, accent | 보내지 않음. 템플릿 코드의 호환/표현 값 |
| 이름·예식 일시·장소·각 섹션 | body에 같은 키로 저장 |
| heroPhoto/gallery/guestbookPhoto | body의 같은 위치. url/status를 빼고 storageKey 사용 |
| 사진 배열 순서·focalX/focalY/zoom | 그대로 body에 저장 |

프론트의 처리 중/실패 사진과 data:/blob: URL은 저장하지 않는다. 서버가 사진 업로드를 완료한 뒤 받은 값만 보낸다. 관리 제목·템플릿·글꼴을 body에 중복 저장하지 않는다.

서버는 소유한 청첩장 행을 잠그고 expectedVersion이 현재와 다르면 409를 반환한다. 성공하면 version을 1 증가시키고 결과를 반환한다.

```json
{ "id": "301", "version": 8, "status": "PUBLISHED" }
```

실제 화면에 필요한 전체 응답은 body를 펼치고 managementTitle/templateId/font를 합쳐 기존 `InvitationContent`로 변환한다. templateVersion과 accent는 프론트 템플릿 메타데이터로 채우며 사진 url/status는 서버 응답에서 구성한다. 관리용 응답은 작성본과 공개본을, 하객 응답은 정제한 공개본만 사용한다.

`POST /invitations/301/close`는 현재 버전을 보내고 같은 청첩장 잠금 아래 CLOSED로 바꾼다. `DELETE /invitations/301?expectedVersion=8`도 소유권·버전을 확인하고 실제 삭제한다.

```json
{ "expectedVersion": 8 }
```

## 사진 업로드

`POST /invitations/301/photos`에 `multipart/form-data`의 file 한 개를 보낸다. 청첩장 소유권과 실제 이미지 형식/크기를 확인하고 S3 업로드 성공 후 반환한다. 클라이언트가 저장 위치를 정하지 않는다.

```json
{
  "id": "00000001-1111-4111-8111-111111111111",
  "storageKey": "invitations/301/00000001-1111-4111-8111-111111111111.jpg",
  "name": "대표사진.jpg",
  "url": "/api/invitations/301/photos/00000001-1111-4111-8111-111111111111",
  "status": "ready",
  "focalX": 50,
  "focalY": 50,
  "zoom": 1
}
```

업로드 후 해당 위치의 사진을 교체하고 저장한다. 별도 파일 완료 요청·assetKey·placementId·파일 상태 조회 API는 만들지 않는다. 공개 사진 URL은 서버가 publicId로 구성하고 공개 상태와 PUBLISHED의 참조를 확인한다. 서버는 임의 storageKey/외부 URL을 읽어 주지 않는다.

## 하객 참석 응답

`POST /public/invitations/{publicId}/rsvp`는 새 참석 응답을 제출한다. 하객의 기존 응답 조회·수정 API는 제공하지 않는다.

```json
{ "name": "김하객", "status": "attending", "side": "groom" }
```

서버는 소문자 API 값을 DB의 ATTENDING/DECLINING, GROOM/BRIDE로 변환한다. 공개 상태와 공개본 rsvp.enabled, 필수값·길이를 확인하고 새 행을 INSERT한다. 수정용 쿠키·토큰 해시·하객이 지정한 기존 응답 ID는 받지 않는다. 이름이 같아도 기존 행을 덮어쓰지 않는다.

소유자용 `GET /invitations/301/responses`는 제출 시각 최신순으로 명단과 필터·집계를 제공한다. `DELETE /invitations/301/responses/501`은 소유권 확인 후 선택한 응답 한 행만 실제 삭제한다. 제출자에게 명단이나 다른 하객 정보는 공개하지 않는다.

## 방명록

`POST /public/invitations/{publicId}/guestbook`의 본문은 이름·메시지다. 제출 UUID나 Idempotency-Key 헤더는 필요 없다.

```json
{ "name": "김하객", "message": "두 분의 결혼을 축하해요!" }
```

공개 상태와 공개본 guestbookEnabled, 이름·메시지의 필수값과 길이만 확인한다. 같은 작성자·같은 내용·반복 전송도 매번 새 ID의 행을 INSERT한다. 작성 횟수 제한과 중복 검사, 기존 글 갱신은 하지 않는다.

공개 조회는 해당 청첩장의 글을 최신순으로 반환한다. 하객 수정·삭제 API는 제공하지 않는다. 소유자용 `DELETE /invitations/301/guestbook/501`은 소유권을 확인하고 지정한 글 한 행을 실제 삭제한다. 이름이나 메시지로 다른 중복 글까지 삭제하지 않는다.

전역 요청 기록은 없다. 청첩장 생성 등 모든 POST의 자동 재전송까지 보장하는 계약을 추가하지 않는다. 생성 응답을 놓쳤다면 목록을 확인하며 무조건 자동 재시도하지 않는다.
