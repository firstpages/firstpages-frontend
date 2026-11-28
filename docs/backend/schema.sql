-- Firstpages MVP: 7 tables / 44 columns. MySQL 8.4 / InnoDB.
-- New empty schema only. This is a design file, not a migration for existing data.
-- All persisted timestamps use UTC. Wedding date/time stay in JSON as Korea local values.
SET time_zone = '+00:00';

-- 카카오 회원과 가입 시 동의 시각
CREATE TABLE `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `kakao_user_id` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `nickname` VARCHAR(30) NOT NULL,
  `terms_accepted_at` DATETIME(6) NULL,
  `privacy_accepted_at` DATETIME(6) NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_kakao` (`kakao_user_id`),
  CONSTRAINT `ck_users_nickname` CHECK (CHAR_LENGTH(TRIM(`nickname`)) BETWEEN 1 AND 30)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 디자인 목록. 실제 레이아웃·팔레트는 기존 프론트 코드에서 관리
CREATE TABLE `templates` (
  `id` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `name` VARCHAR(60) NOT NULL,
  `subtitle` VARCHAR(120) NOT NULL,
  `description` VARCHAR(500) NOT NULL,
  `category` VARCHAR(32) NOT NULL,
  `tags` JSON NOT NULL,
  `cover_url` VARCHAR(512) NOT NULL,
  `default_font_key` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `is_selectable` BOOLEAN NOT NULL DEFAULT TRUE,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  CONSTRAINT `ck_templates_tags` CHECK (JSON_TYPE(`tags`) = 'ARRAY'),
  CONSTRAINT `ck_templates_selectable` CHECK (`is_selectable` IN (0, 1))
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 회원이 찜한 디자인
CREATE TABLE `template_favorites` (
  `user_id` BIGINT NOT NULL,
  `template_id` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`user_id`, `template_id`),
  KEY `ix_favorites_recent` (`user_id`, `created_at` DESC),
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_favorites_template` FOREIGN KEY (`template_id`) REFERENCES `templates` (`id`) ON DELETE RESTRICT
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 청첩장의 소유권·공개 링크·상태
CREATE TABLE `invitations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `owner_id` BIGINT NOT NULL,
  `management_title` VARCHAR(50) NOT NULL DEFAULT '',
  `public_id` CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `status` VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'DRAFT',
  `version` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invitations_public` (`public_id`),
  KEY `ix_invitations_owner_recent` (`owner_id`, `updated_at` DESC, `id` DESC),
  CONSTRAINT `fk_invitations_owner` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_invitations_status` CHECK (`status` IN ('DRAFT', 'PUBLISHED', 'CLOSED')),
  CONSTRAINT `ck_invitations_version` CHECK (`version` >= 0)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 작성본과 현재 공개본. 청첩장마다 각각 최대 한 행
CREATE TABLE `invitation_documents` (
  `invitation_id` BIGINT NOT NULL,
  `kind` VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `template_id` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `font_key` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `body` JSON NOT NULL,
  PRIMARY KEY (`invitation_id`, `kind`),
  CONSTRAINT `fk_documents_invitation` FOREIGN KEY (`invitation_id`) REFERENCES `invitations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_documents_template` FOREIGN KEY (`template_id`) REFERENCES `templates` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `ck_documents_kind` CHECK (`kind` IN ('DRAFT', 'PUBLISHED')),
  CONSTRAINT `ck_documents_body` CHECK (JSON_TYPE(`body`) = 'OBJECT')
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 하객 참석 응답. 제출만 받고 하객 수정은 제공하지 않는다.
CREATE TABLE `rsvp_responses` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `invitation_id` BIGINT NOT NULL,
  `name` VARCHAR(20) NOT NULL,
  `status` VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `side` VARCHAR(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `ix_rsvp_recent` (`invitation_id`, `created_at` DESC, `id` DESC),
  CONSTRAINT `fk_rsvp_invitation` FOREIGN KEY (`invitation_id`) REFERENCES `invitations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_rsvp_name` CHECK (CHAR_LENGTH(TRIM(`name`)) BETWEEN 1 AND 20),
  CONSTRAINT `ck_rsvp_status` CHECK (`status` IN ('ATTENDING', 'DECLINING')),
  CONSTRAINT `ck_rsvp_side` CHECK (`side` IN ('GROOM', 'BRIDE'))
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- 방명록. 같은 이름·내용의 반복 작성을 허용한다.
CREATE TABLE `guestbook_entries` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `invitation_id` BIGINT NOT NULL,
  `name` VARCHAR(20) NOT NULL,
  `message` VARCHAR(500) NOT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `ix_guestbook_recent` (`invitation_id`, `created_at` DESC, `id` DESC),
  CONSTRAINT `fk_guestbook_invitation` FOREIGN KEY (`invitation_id`) REFERENCES `invitations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_guestbook_name` CHECK (CHAR_LENGTH(TRIM(`name`)) BETWEEN 1 AND 20),
  CONSTRAINT `ck_guestbook_message` CHECK (CHAR_LENGTH(TRIM(`message`)) BETWEEN 1 AND 500)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
