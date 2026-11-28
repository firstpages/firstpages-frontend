-- Query examples: :parameters are placeholders for JPA/JDBC binding.
-- Do not concatenate request values into these SQL strings.

-- Owner dashboard: one DRAFT document per invitation. Current photos are in body.
SELECT i.id, i.management_title, i.public_id, i.status, i.version, i.updated_at,
       d.template_id, d.font_key, d.body
FROM invitations i
JOIN invitation_documents d ON d.invitation_id = i.id AND d.kind = 'DRAFT'
WHERE i.owner_id = :owner_id
ORDER BY i.updated_at DESC, i.id DESC
LIMIT 20;

-- The common owner mutation gate. Run within a short transaction.
SELECT id, version, status
FROM invitations
WHERE id = :invitation_id AND owner_id = :owner_id
FOR UPDATE;
-- Compare expectedVersion in the service; a stale request returns 409.
-- Save DRAFT; for publish also save the sanitized PUBLISHED, then update parent.
UPDATE invitations
SET management_title = :management_title, version = version + 1,
    updated_at = UTC_TIMESTAMP(6)
WHERE id = :invitation_id AND owner_id = :owner_id;

-- Public read: expose only PUBLISHED and sanitize hidden fields in the service.
SELECT i.id, i.public_id, d.template_id, d.font_key, d.body
FROM invitations i
JOIN invitation_documents d ON d.invitation_id = i.id AND d.kind = 'PUBLISHED'
WHERE i.public_id = :public_id AND i.status = 'PUBLISHED';

-- Guest write gate. Check public body rsvp.enabled / guestbookEnabled afterwards.
SELECT id, status FROM invitations
WHERE public_id = :public_id AND status = 'PUBLISHED'
FOR UPDATE;

-- Favorite list; PRIMARY KEY(user_id, template_id) prevents duplicate favorites.
SELECT t.*
FROM template_favorites f JOIN templates t ON t.id = f.template_id
WHERE f.user_id = :owner_id
ORDER BY f.created_at DESC, f.template_id;

-- Owner-only attendance list/count. No public attendance-list endpoint.
SELECT id, name, status, side, created_at
FROM rsvp_responses
WHERE invitation_id = :invitation_id
ORDER BY created_at DESC, id DESC
LIMIT 20;
SELECT status, side, COUNT(*) AS count
FROM rsvp_responses WHERE invitation_id = :invitation_id
GROUP BY status, side;

-- RSVP: insert a new response; no guest update or editing identity.
INSERT INTO rsvp_responses (invitation_id, name, status, side)
VALUES (:invitation_id, :name, :status, :side);
-- Owner authorization happens first. Delete only the selected response.
DELETE FROM rsvp_responses
WHERE invitation_id = :invitation_id AND id = :response_id;

-- Guestbook: every submission creates a new row, including identical messages.
INSERT INTO guestbook_entries (invitation_id, name, message)
VALUES (:invitation_id, :name, :message);
SELECT id, name, message, created_at FROM guestbook_entries
WHERE invitation_id = :invitation_id
ORDER BY created_at DESC, id DESC
LIMIT 10;
-- Owner authorization happens first. Delete only the selected post.
DELETE FROM guestbook_entries
WHERE invitation_id = :invitation_id AND id = :entry_id;

-- Child documents/RSVP/guestbook are deleted by FK CASCADE.
-- Run after owner/version checks and clean the S3 prefix after commit.
DELETE FROM invitations WHERE id = :invitation_id AND owner_id = :owner_id;
