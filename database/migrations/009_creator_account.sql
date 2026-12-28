BEGIN;
ALTER TABLE creator_auth.codes ADD COLUMN IF NOT EXISTS mobile_suffix text CHECK (mobile_suffix ~ '^[0-9]{4}$');
ALTER TABLE creator_auth.accounts ADD COLUMN IF NOT EXISTS mobile_suffix text CHECK (mobile_suffix ~ '^[0-9]{4}$');
CREATE TABLE IF NOT EXISTS creator_auth.account_drafts (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  private_details text NOT NULL,
  terms_version text,
  accepted_at timestamptz,
  privacy_version text,
  acknowledged_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
