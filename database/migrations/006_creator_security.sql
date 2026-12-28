BEGIN;
CREATE SCHEMA IF NOT EXISTS creator_auth;
CREATE TABLE IF NOT EXISTS creator_auth.codes (
  token text PRIMARY KEY,
  phone text NOT NULL,
  proof text NOT NULL,
  created timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS creator_codes_phone ON creator_auth.codes(phone, created);
CREATE TABLE IF NOT EXISTS creator_auth.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  last_step bigint
);
CREATE TABLE IF NOT EXISTS creator_auth.devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account uuid NOT NULL REFERENCES creator_auth.accounts(id),
  credential text NOT NULL,
  label text NOT NULL,
  last_used timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account, credential)
);
CREATE TABLE IF NOT EXISTS creator_auth.sessions (
  token text PRIMARY KEY,
  account uuid NOT NULL REFERENCES creator_auth.accounts(id),
  device uuid REFERENCES creator_auth.devices(id) ON DELETE CASCADE,
  created timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  attempts integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS creator_sessions_account ON creator_auth.sessions(account);
COMMIT;
