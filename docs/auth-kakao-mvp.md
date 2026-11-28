# 카카오 전용 MVP 인증 연결

프론트는 Spring Boot의 카카오 OAuth 로그인과 HttpOnly JWT 쿠키를 사용해요. 서버가 확인한 사용자의 닉네임이 있으면 회원용 청첩장 기능을 이용할 수 있어요. 닉네임이 없으면 가입 준비 안내를 표시해요. 가입 완료 API는 현재 명세에 포함되어 있지 않아요.

## 로컬 실행 설정

`.env.example`을 참고해 `.env.local`에 다음 공개 설정을 사용해요. 기존 지도 키는 별도로 유지해요.

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
VITE_KAKAO_AUTH_URL=http://localhost:8080/oauth2/authorization/kakao
```

환경변수를 바꾸면 Vite를 다시 시작해요. 개발 서버는 `http://localhost:5173`을 사용하며, 포트가 사용 중이면 다른 포트로 자동 변경하지 않아요. 백엔드는 해당 프론트 Origin의 credential 요청을 허용해야 해요. 쿠키를 공유하려면 브라우저에서 `localhost`와 `127.0.0.1`을 섞지 않아요.

| 설정 | 의미 |
| --- | --- |
| `VITE_API_BASE_URL` | API 기준 주소. 아래 API 경로에서 `/api`를 제외한 경로를 붙여요. 미설정 기본값은 `/api`예요. |
| `VITE_KAKAO_AUTH_URL` | 서버의 카카오 로그인 시작 주소. 미설정·유효하지 않은 주소면 로그인 시작 대신 안내를 표시해요. |
| `VITE_KAKAO_MAP_APP_KEY` | 지도용 공개 JavaScript 키. 로그인용 서버 키와는 별개예요. |

카카오 REST API 키·클라이언트 시크릿·JWT 서명키는 프론트 환경변수에 넣지 않아요.

## 로그인 흐름

```text
카카오로 시작하기
→ http://localhost:8080/oauth2/authorization/kakao
→ 카카오 인증
→ http://localhost:8080/login/oauth2/code/kakao (Spring Security)
→ 백엔드의 access_token·refresh_token HttpOnly 쿠키 설정
→ http://localhost:5173/auth/callback
→ GET http://localhost:8080/api/users/me
```

로그인 버튼은 설정된 시작 URL로 문서 전체를 이동해요. 백엔드가 고정 콜백 주소로 이동하므로 `returnTo` 파라미터를 추가하지 않아요. 인증 전에 선택한 `next/template/favorite`는 같은 탭의 `sessionStorage`로 보존해요.

콜백은 서버가 반환한 사용자 ID와 닉네임을 검증해요. 유효한 닉네임이 있으면 메인이나 저장된 화면으로 이동해요. 디자인을 선택한 뒤 로그인한 경우 디자인 상세로 돌아와 제작을 시작할 수 있어요. 닉네임이 `null`이거나 공백이면 `profile_required` 상태로 구분해 `/auth/onboarding`으로 이동해요. 이 상태에서는 청첩장을 만들 수 없어요.

`/auth/onboarding`에서 가입 준비 안내를 보고 템플릿을 둘러보거나 로그아웃할 수 있어요.

앱 헤더·탭바는 시작 화면과 `/auth/*`에서 숨겨요. 하객용 `/i/:publicId`는 로그인으로 보내지 않아요.

## 현재 백엔드 계약

| 요청 | 현재 처리 |
| --- | --- |
| `GET /oauth2/authorization/kakao` | 브라우저 이동으로 카카오 인증 시작 |
| `GET /login/oauth2/code/kakao` | Spring Security 전용 콜백. 프론트가 직접 호출하지 않아요. |
| `GET /api/csrf` | `XSRF-TOKEN` 쿠키 초기화. 성공 본문 `data`는 `null`이에요. |
| `GET /api/users/me` | JWT 쿠키로 현재 사용자 조회 |
| `POST /api/auth/reissue` | CSRF 헤더와 Refresh 쿠키로 Access·Refresh 쿠키를 교체 |
| `POST /api/auth/logout` | CSRF 헤더와 Refresh 쿠키로 서버 로그아웃. 성공 응답 후 프론트도 회원 상태를 비워요. |

현재 사용자의 성공 응답이에요.

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "요청이 성공적으로 처리되었습니다.",
  "data": { "id": 1, "nickname": "첫장" }
}
```

신규 사용자는 현재 백엔드에서 자동 생성되며 `nickname`이 `null`일 수 있어요. 프론트는 양의 안전한 정수 ID와 문자열 또는 `null` 닉네임을 검증해요. ID는 내부 사용자 ID로 사용할 때 문자열로 변환해요. URL의 사용자 값이나 localStorage의 소셜 계정 주장으로 로그인하지 않아요.

인증 요청에서 HTTP 401을 받으면 `POST /api/auth/reissue`를 호출해요. 동시에 만료된 요청은 같은 재발급을 기다린 뒤 각각 한 번씩 다시 보냅니다. 서버가 재발급을 HTTP 401로 거절하면 미인증 상태로 돌아가요. 네트워크 오류와 잘못된 응답은 콜백에서 다시 확인할 수 있어요. 카카오 인증 실패 시 서버가 보내준 `?error=oauth2_failed`를 읽어 시작 화면에서 다시 시도하라고 안내해요.

## 쿠키와 CSRF

인증이 필요한 Axios 요청은 `withCredentials: true`를 사용해요. `access_token`, `refresh_token`은 서버가 발급하는 HttpOnly 쿠키예요. 템플릿과 하객용 공개 청첩장 조회는 쿠키 없이 호출해요.

상태 변경 요청은 먼저 `GET /api/csrf`를 호출하고 `XSRF-TOKEN` 쿠키의 값을 `X-XSRF-TOKEN` 헤더에 넣어요. 동시에 필요한 초기화 요청은 합쳐요. 현재 백엔드의 CSRF 성공 응답은 아래처럼 토큰 본문을 포함하지 않아요.

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "요청이 성공적으로 처리되었습니다.",
  "data": null
}
```

CSRF 토큰을 얻지 못하면 상태 변경 요청을 보내지 않아요. 백엔드는 credential CORS와 `X-XSRF-TOKEN` 헤더를 허용해야 해요. 배포 시 API 주소·쿠키 도메인·Secure·SameSite·CORS를 실제 도메인에 맞춰야 해요. API가 다른 호스트이면 현재 쿠키 기반 CSRF 조회 방식이 가능한지 함께 확인해야 해요.

현재 서버는 만료된 Access 쿠키가 있으면 `/api/csrf`도 401로 거절할 수 있어요. 이 경우 이미 발급된 `XSRF-TOKEN` 쿠키가 있으면 그 값을 사용해요. CSRF 쿠키까지 없는 경우에는 서버가 `/api/csrf`를 허용해야 재발급이나 로그아웃 요청을 보낼 수 있어요.

## 추가로 필요한 계약

아래 계정 기능은 서버 API 명세가 필요해요.

- 신규 회원의 가입 대기 여부, 필요한 약관·개인정보 문서의 본문·버전·필수 동의 조회
- 동의와 닉네임을 저장해 가입을 완료하는 요청 및 완료 응답
- 기존 회원의 닉네임 변경
- 회원 탈퇴와 관련 데이터 처리

## 로그인 후 복귀

`firstpage-auth-intent`에는 `{ id, next, template?, favorite? }`만 저장해요. `next`는 안전한 앱 내부 상대 경로로 제한해요. 로그인 복원은 서버 사용자 응답을 사용하며, 동시에 진행하는 조회는 합쳐요. 개발 환경에서도 회원 상태는 서버가 확인한 응답으로만 설정해요.

실제 OAuth 검증은 카카오 인증 후 브라우저 쿠키, 콜백, 서버 사용자 응답을 확인하는 단계까지 포함해요.
