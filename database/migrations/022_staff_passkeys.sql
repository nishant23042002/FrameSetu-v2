BEGIN;
CREATE TABLE IF NOT EXISTS staff_auth.passkeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account uuid NOT NULL REFERENCES staff_auth.accounts(id),
  credential_id text UNIQUE NOT NULL,
  public_key bytea NOT NULL,
  counter bigint NOT NULL CHECK (counter >= 0),
  label text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used timestamptz,
  revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS staff_passkeys_account ON staff_auth.passkeys(account) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS staff_auth.challenges (
  ticket text PRIMARY KEY,
  challenge text NOT NULL,
  grant_id uuid REFERENCES staff_auth.grants(id),
  access_version integer,
  session_token text,
  operation jsonb NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '2 minutes'
);
CREATE TABLE IF NOT EXISTS staff_auth.recoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account uuid NOT NULL REFERENCES staff_auth.accounts(id),
  requested_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_open_recovery ON staff_auth.recoveries(account) WHERE closed_at IS NULL;
ALTER TABLE staff_auth.audit ADD COLUMN IF NOT EXISTS target uuid;
ALTER TABLE staff_auth.audit ADD COLUMN IF NOT EXISTS result text;
ALTER TABLE staff_auth.sessions ADD COLUMN IF NOT EXISTS passkey uuid REFERENCES staff_auth.passkeys(id);
UPDATE staff_auth.sessions SET verified_at = NULL WHERE passkey IS NULL AND verified_at IS NOT NULL;
COMMIT;
