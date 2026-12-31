BEGIN;
CREATE TABLE IF NOT EXISTS creator_auth.portfolio_drafts (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  private_links text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS creator_auth.portfolio_projects (
  account uuid REFERENCES creator_auth.portfolio_drafts(account) ON DELETE CASCADE,
  id uuid NOT NULL,
  private_details text NOT NULL,
  private_images text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account, id)
);
COMMIT;
