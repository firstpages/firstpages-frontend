# 템플릿 완성 견본 검수·DB 입력 자료

현재 사용자에게 제공하는6종의 **샘플 보기와 동일한 body 전체**를 JSON으로 추출했다. 정적 생성 자료이며 실제 DB에 적용하지 않았다.

## 테이블에 넣을6개 전체 JSON

**[template-rows.json](./template-rows.json)**에는6종의 메타데이터와 `preview_body` 전체를 모두 포함한 배열이 들어 있다. 다른 파일을 참조하는 약식 구조나 생략된 항목 없이 각 객체만으로 한 행을 구성할 수 있다.

| 템플릿 | 메타데이터 + `preview_body`를 포함한 전체 행 JSON |
| --- | --- |
| 아워 모먼트 | [rows/our-moment.json](./rows/our-moment.json) |
| 페이퍼 커버 | [rows/paper-cover.json](./rows/paper-cover.json) |
| 포토 레터 | [rows/photo-letter.json](./rows/photo-letter.json) |
| 고요한 약속 | [rows/quiet-vow.json](./rows/quiet-vow.json) |
| 세이지 프레임 | [rows/sage-frame.json](./rows/sage-frame.json) |
| 하트 노트 | [rows/heart-note.json](./rows/heart-note.json) |

컬럼명은 최신 DDL과 같은 `code`, `name`, `subtitle`, `description`, `category`, `tags`, `cover_url`, `default_font_key`, `preview_body`, `is_selectable`을 사용한다. `tags`는 배열, `preview_body`는 JSON 객체, `is_selectable`은1이다. 자동 생성되는 `id`·`created_at`·`updated_at`은 입력 값에서 제외하며 임의 값이나 `null`을 넣지 않는다. 각 `preview_body`에는 현재 프론트의35개 필드가 모두 들어 있다.

아래의 기존 개별 파일은 `preview_body`만 따로 읽고 비교할 때 사용한다.

| 템플릿 | 미리보기 경로 | `preview_body` JSON |
| --- | --- | --- |
| 아워 모먼트 | `/templates/our-moment/sample` | [our-moment.json](./our-moment.json) |
| 페이퍼 커버 | `/templates/paper-cover/sample` | [paper-cover.json](./paper-cover.json) |
| 포토 레터 | `/templates/photo-letter/sample` | [photo-letter.json](./photo-letter.json) |
| 고요한 약속 | `/templates/quiet-vow/sample` | [quiet-vow.json](./quiet-vow.json) |
| 세이지 프레임 | `/templates/sage-frame/sample` | [sage-frame.json](./sage-frame.json) |
| 하트 노트 | `/templates/heart-note/sample` | [heart-note.json](./heart-note.json) |

각 견본에는 대표 사진1장·서로 다른 갤러리6장·방명록 사진1장, 혼주4명, 두 사람의 연락처2건, 양측 계좌6건, 추가 안내3개, 양쪽 답변이 있는 Q&A3개와 대중교통·주차·셔틀·공유 문구가 들어 있다. 기존 body의 모든 필드를 유지하고 모든 섹션을 활성화했다. 사진은 승인된 투명 컬러 손그림만 사용하며 하트 노트의 기본 글꼴은 이서윤체다.

이름·전화번호·계좌와 안내는 예시용이다. 신랑·신부와 혼주별 연락처를 다르게 입력하고, 모든 계좌의 은행은 카카오뱅크로 통일했다. `placeId: demo-cheongdam`은 기존 개발용 위치 식별값이며 카카오의 실제 장소 ID가 아니다. 지도 표시는 카카오 SDK 설정·네트워크가 필요하지만 예식장 이름·주소·좌표·교통 안내는 JSON에 포함되어 있다. 방명록은 견본 사진과 작성 버튼을 보여주며 실제 하객의 메시지·참석 응답은 사용자 데이터이므로 body에 넣지 않는다.

## 생성과 검증

```sh
npm run export:template-previews
npm run check:template-previews
```

화면은 `getTemplateSampleContent()`가 반환한 객체를 렌더링하고, 추출 스크립트도 같은 함수를 사용한다. 전체 공개 검증·모든 필드 채움·섹션 활성화·항목 수·이미지 실파일을 확인한 뒤 출력한다. 검증 명령은 JSON과 SQL이 현재 화면 데이터와 정확히 일치하는지도 확인한다. 개별 JSON만 수정하면 화면에는 반영되지 않으므로 공통 견본 소스를 수정한 뒤 재생성한다.

공통 완성 내용은 `src/features/templates/complete-preview.ts`, 디자인별 사진·글꼴·팔레트 선택은 `catalog.ts`에서 관리한다. 개발 환경에서는 생성 기록이 있고 편집하지 않은 기존 완성 견본의 이전 예시 값을 한 번 갱신한다. 사진·공개 링크·하객 응답은 보존한다. 새로 만드는 사용자 청첩장은 빈 작성본으로 시작한다. 보관된9종도 같은 완성 데이터 생성기를 사용하지만 선택 가능하게 바꾸거나 DB 입력 자료에 포함하지 않는다.

## DB 입력

- [manifest.json](./manifest.json): 코드·이름·설명·분류·태그·이미지 경로·기본 글꼴과 대응 JSON 파일 목록
- [insert-templates.sql](./insert-templates.sql): **신규 카탈로그**에6종을 하나의 `INSERT ... VALUES` 문으로 추가한다. `id`는 생략하므로 DB가 Long PK를 자동 생성한다. 기존 코드가 있으면 중복 오류가 나며 덮어쓰지 않는다. 메타데이터와 `preview_body` 전체가 포함되어 있어 JSON 파일을 별도로 읽어들이는 작업 없이 SQL 파일 전체를 실행할 수 있다.
- [update-preview-bodies.sql](./update-preview-bodies.sql): **이미 있는 행**의 `code`로 찾아 `preview_body`만 갱신한다. ID·메타데이터·기존 청첩장·사용자 데이터는 변경하지 않는다. 대응 코드가 없는 행은 추가하지 않는다.

SQL은 사용자가 제공한 최신 DDL(`id BIGINT AUTO_INCREMENT`, `code UNIQUE`, `preview_body JSON`)을 기준으로 생성했다. 옛 `docs/backend/schema.sql`의 문자열 PK나 `sort_order`를 사용하지 않는다. `category`는 현재 프론트의 `theme` 값(`photo`, `minimal`, `handwriting`)을 기록한다. SQL 파일은 UTF-8로 저장하며 이름·문구·주소를 일반 문자열로 읽을 수 있다. `JSON_OBJECT`·`JSON_ARRAY`로 JSON을 구성하고, 개행은 `CHAR(10)`으로 보존한다. JSON의 true/false는 숫자1/0이 되지 않도록 `CAST('true' AS JSON)`·`CAST('false' AS JSON)`을 사용한다. 파일의 `SET NAMES utf8mb4`는 해당 연결의 문자 인코딩을 지정한다.

body의 `templateId`는 아직 **현재 프론트의 디자인 코드**다. 부모 `templates.id`나 청첩장 생성 요청의 Long `templateId`와 구분해야 한다. 서버 응답을 현재 프론트로 연결할 때 숫자 PK와 `code`를 매핑하는 작업은 별도로 필요하다. JSON 내부 사진·반복 항목의 `id`도 DB PK가 아닌 body 내부 식별자다. 이 자료는 현재 프론트 body와 일치하는 견본이며, 아직 합의하지 않은 서버 전용 body 변환이나 실제 DB 마이그레이션을 수행하지 않는다.
