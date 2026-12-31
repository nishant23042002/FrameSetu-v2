BEGIN;
ALTER TABLE creator_auth.submissions ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE staff_auth.moderation_cases ADD COLUMN IF NOT EXISTS archived_at timestamptz;
CREATE TABLE IF NOT EXISTS staff_auth.review_rehearsals (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id),
  directory_slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
