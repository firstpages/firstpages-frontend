# 첫장 MVP JPA 구현 메모

2026-11-06. **7개 테이블만 엔티티로 구현**한다. 이는 아직 존재하지 않는 서버 서비스의 구현 지침이며 아래 발췌를 실행·컴파일했다는 뜻은 아니다.

## 매핑

- 회원·청첩장·참석 응답·방명록 PK는 Long/IDENTITY. templates의 PK는 기존 프론트와 같은 String이다.
- 찜은 `(user_id, template_id)`, 문서는 `(invitation_id, kind)` 복합 키다. @EmbeddedId 또는 @IdClass 중 프로젝트에서 사용하는 한 방식으로 매핑한다.
- body와 tags는 Hibernate JSON 매핑을 사용한다. body는 현재 편집 DTO의 값 객체이며 수정 시 새 값으로 교체한다. [Hibernate JSON 매핑](https://docs.hibernate.org/orm/7.1/userguide/html_single/#basic-mapping-json)
- 선택 값은 VARCHAR 컬럼에 맞춘다. String 필드와 DTO enum 변환을 사용해도 충분하다. JPA enum을 쓰면 Hibernate가 native ENUM으로 기대하지 않도록 VARCHAR JDBC 타입을 지정한다.
- 기록 시각은 UTC, DB DATETIME(6)에 맞춘다. 예식 일시는 JSON의 날짜/시각 문자열이며 Asia/Seoul로 해석한다.
- 설정은 [최소 예시](examples/application-jpa.yml). 테이블 생성은 Flyway SQL, Hibernate는 validate로 검사한다. 실제 backend의 local/prod 프로필과 비밀값 파일은 이 프론트 문서 작업에서 변경하지 않는다.

## 청첩장 저장에 필요한 잠금 하나

작은 프로젝트에서는 청첩장 행의 PESSIMISTIC_WRITE 잠금으로 해당 청첩장의 변경을 직렬화한다. 여러 단계 CAS·자식 버전·파일 락을 만들지 않는다. [Jakarta Persistence 잠금](https://docs.spring.io/spring-data/jpa/reference/jpa/locking.html)

Repository의 핵심 조회 예시다. 메서드는 트랜잭션 안에서 호출한다.

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select i from Invitation i where i.id = :id and i.owner.id = :ownerId")
Optional<Invitation> findOwnedForUpdate(
    @Param("id") Long id,
    @Param("ownerId") Long ownerId
);
```

서비스 저장 절차:

```text
@Transactional
  로그인 회원으로 findOwnedForUpdate
  현재 version != expectedVersion 이면 409
  동작 가능한 상태와 템플릿·본문 검증
  DRAFT 저장
  공개/변경 적용이면 정제한 PUBLISHED도 저장하고 PUBLISHED 상태 적용
  관리 제목 수정, version 1 증가, updated_at 갱신
  flush 후 결과 반환
```

version은 잠금 아래에서 수동 증가시키는 일반 Integer 필드로 매핑한다. 여기에 @Version을 추가하지 않는다. 문서/사진만 변경해도 반드시 같은 부모 잠금·버전 증가를 거친다. 소유권 확인 없는 getReferenceById로 저장 경계를 우회하지 않는다.

S3 이미지 업로드·실제 파일 검사는 DB 저장 트랜잭션 전에 완료한다. 저장 트랜잭션에서는 검증한 같은 청첩장 파일 키를 기록한다. 파일 정리는 [설계안](database-design-proposal.md)의 청첩장 단위 정책을 따른다.

## 트랜잭션 범위

| 동작 | 같은 DB 트랜잭션에서 처리 |
| --- | --- |
| 생성 | invitations + 빈 DRAFT |
| 저장/공개/종료 | 청첩장 잠금·버전 + 해당 문서·상태 |
| 참석 응답 | 공개 청첩장 잠금 + 공개본 기능 확인 + 새 응답 INSERT |
| 방명록 제출/삭제 | 청첩장 잠금 + 공개/소유권 확인 + 새 글 INSERT 또는 선택한 글 DELETE |
| 청첩장 삭제 | 소유권·버전 확인 + 부모 DELETE, 자식은 DB CASCADE |
| 회원 탈퇴 | 회원 삭제와 소속 데이터 CASCADE. 커밋 후 세션·S3 정리 |

하객 쓰기도 같은 청첩장 행을 먼저 잠가 공개 종료/삭제와 순서를 정한다. 현재 규모에서는 한 청첩장의 하객 쓰기를 짧게 직렬화하는 방식으로 충분하다. 요청 입력 검증과 이미지 네트워크 작업을 잠금 전에 끝내고, 트랜잭션 안에서 공개 상태·공개본 기능을 다시 확인한다.

UNIQUE 충돌로 실패한 트랜잭션 안에서 복구 조회를 계속하지 않는다. 같은 가입/찜 요청인지 확인할 필요가 있으면 실패 트랜잭션 종료 후 새 트랜잭션에서 조회한다. 청첩장 버전 충돌은 최신 값을 덮지 않고 409로 반환한다.

## 인덱스와 삭제

[쿼리 예시](examples/queries.sql)의 실제 목록을 위한 인덱스만 둔다.

- 회원별 최근 청첩장: owner_id, updated_at, id.
- 회원별 최근 찜: user_id, created_at.
- 청첩장별 참석 응답: invitation_id, created_at, id. 상태별 집계는 같은 청첩장 범위에서 계산한다.
- 방명록 최신순 조회: invitation_id, created_at, id.
- 카카오 계정·공개 링크·찜은 PK/UNIQUE로 중복을 막는다. 참석 응답은 제출 전용이며 하객 수정·본인 식별용 토큰을 두지 않는다. 방명록은 같은 이름·내용의 반복 등록을 허용한다.

회원·청첩장 삭제의 소속 데이터 정리는 DB ON DELETE CASCADE에 맡긴다. JPA의 자식 컬렉션을 전부 로드해서 한 건씩 지우는 구현은 만들지 않는다. 삭제 후 같은 영속성 컨텍스트의 이미 로드한 자식 엔티티를 다시 사용하지 않는다.

가입 대기·로그인 세션·간단한 요청 제한은 기존 Redis를 사용한다. Redis 락, 분산 락 프레임워크, 범용 멱등 테이블, outbox, 파일 처리 작업 테이블은 현재 범위에 없다.
