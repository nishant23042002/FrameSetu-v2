BEGIN;
CREATE SCHEMA IF NOT EXISTS staff_auth;
CREATE TABLE IF NOT EXISTS staff_auth.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  invite_digest text,
  invite_expires timestamptz,
  password_hash text,
  factor_version uuid,
  last_step bigint,
  access_version integer NOT NULL DEFAULT 1,
  disabled_at timestamptz,
  failures integer NOT NULL DEFAULT 0,
  retry_at timestamptz
);
CREATE TABLE IF NOT EXISTS staff_auth.grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account uuid NOT NULL REFERENCES staff_auth.accounts(id),
  role text NOT NULL CHECK (role IN ('reviewer', 'support', 'finance', 'owner')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_active_role ON staff_auth.grants(account, role) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS staff_auth.sessions (
  token text PRIMARY KEY,
  grant_id uuid NOT NULL REFERENCES staff_auth.grants(id),
  access_version integer NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  pending_hash text,
  pending_factor uuid,
  attempts integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS staff_sessions_grant ON staff_auth.sessions(grant_id);
CREATE TABLE IF NOT EXISTS staff_auth.audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  grant_id uuid NOT NULL REFERENCES staff_auth.grants(id),
  action text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
