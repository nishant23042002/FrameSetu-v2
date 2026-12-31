BEGIN;
CREATE TABLE IF NOT EXISTS creator_auth.submissions (
  account uuid NOT NULL REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  snapshot text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  withdrawn_at timestamptz,
  PRIMARY KEY (account, revision)
);
CREATE UNIQUE INDEX IF NOT EXISTS creator_active_submission
  ON creator_auth.submissions(account) WHERE withdrawn_at IS NULL;
COMMIT;
