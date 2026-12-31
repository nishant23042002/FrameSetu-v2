BEGIN;
CREATE TABLE IF NOT EXISTS creator_auth.contact_drafts (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  private_details text NOT NULL,
  confirmed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE creator_auth.contact_drafts ADD COLUMN IF NOT EXISTS confirmed boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS creator_auth.contact_codes (
  account uuid REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  session_token text NOT NULL,
  phone text NOT NULL,
  proof text NOT NULL,
  created timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false,
  PRIMARY KEY (account, created)
);
ALTER TABLE creator_auth.contact_codes DROP CONSTRAINT IF EXISTS contact_codes_session_token_fkey;
CREATE INDEX IF NOT EXISTS creator_contact_phone ON creator_auth.contact_codes(phone, created);
COMMIT;
