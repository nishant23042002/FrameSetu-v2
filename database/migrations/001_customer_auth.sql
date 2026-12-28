BEGIN;
CREATE SCHEMA IF NOT EXISTS customer_auth;
CREATE TABLE IF NOT EXISTS customer_auth.challenges (
  token text PRIMARY KEY,
  phone text NOT NULL,
  client text NOT NULL,
  mode text NOT NULL CHECK (mode IN ('dev', '2factor')),
  proof text NOT NULL,
  created timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0,
  verified boolean NOT NULL DEFAULT false,
  consumed boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS challenges_phone ON customer_auth.challenges(phone, created);
CREATE INDEX IF NOT EXISTS challenges_client ON customer_auth.challenges(client, created);

CREATE TABLE IF NOT EXISTS customer_auth.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  name text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  terms_version text NOT NULL DEFAULT 'v1'
);
CREATE TABLE IF NOT EXISTS customer_auth.sessions (
  token text PRIMARY KEY,
  customer uuid NOT NULL REFERENCES customer_auth.accounts(id),
  created timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now()
);
COMMIT;
