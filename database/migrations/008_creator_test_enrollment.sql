BEGIN;
ALTER TABLE creator_auth.accounts ADD COLUMN IF NOT EXISTS factor_version text NOT NULL DEFAULT '';
ALTER TABLE creator_auth.sessions ADD COLUMN IF NOT EXISTS replacement_version text;
COMMIT;
