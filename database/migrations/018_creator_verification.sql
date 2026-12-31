BEGIN;
ALTER TABLE creator_auth.submissions ADD COLUMN IF NOT EXISTS outcome text
  CHECK (outcome IN ('approved', 'changes', 'rejected'));
DROP INDEX IF EXISTS creator_auth.creator_active_submission;
CREATE UNIQUE INDEX creator_active_submission ON creator_auth.submissions(account)
  WHERE withdrawn_at IS NULL AND outcome IS DISTINCT FROM 'changes';

CREATE TABLE IF NOT EXISTS staff_auth.review_conflicts (
  account uuid NOT NULL REFERENCES creator_auth.accounts(id),
  staff uuid NOT NULL REFERENCES staff_auth.accounts(id),
  PRIMARY KEY (account, staff)
);
CREATE TABLE IF NOT EXISTS staff_auth.verifications (
  account uuid NOT NULL,
  revision integer NOT NULL,
  actor uuid NOT NULL REFERENCES staff_auth.accounts(id),
  grant_id uuid NOT NULL REFERENCES staff_auth.grants(id),
  decision text NOT NULL CHECK (decision IN ('recommend', 'approved', 'changes', 'rejected')),
  founder boolean NOT NULL,
  checks text[] NOT NULL,
  reason text NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account, revision, actor),
  FOREIGN KEY (account, revision) REFERENCES creator_auth.submissions(account, revision)
);
CREATE UNIQUE INDEX IF NOT EXISTS verification_final ON staff_auth.verifications(account, revision)
  WHERE decision <> 'recommend';
CREATE TABLE IF NOT EXISTS creator_auth.studio_access (
  account uuid PRIMARY KEY,
  revision integer NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (account, revision) REFERENCES creator_auth.submissions(account, revision)
);
COMMIT;
