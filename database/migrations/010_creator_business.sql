BEGIN;
CREATE TABLE IF NOT EXISTS creator_auth.business_drafts (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  private_details text NOT NULL,
  complete boolean NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
