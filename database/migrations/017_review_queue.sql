BEGIN;
CREATE TABLE IF NOT EXISTS staff_auth.review_team (
  role text PRIMARY KEY CHECK (role IN ('owner', 'reviewer')),
  grant_id uuid UNIQUE NOT NULL REFERENCES staff_auth.grants(id)
);
CREATE TABLE IF NOT EXISTS staff_auth.review_queue (
  account uuid NOT NULL,
  revision integer NOT NULL,
  assigned_to uuid REFERENCES staff_auth.grants(id),
  priority boolean NOT NULL DEFAULT false,
  escalation text CHECK (char_length(escalation) BETWEEN 1 AND 300),
  version integer NOT NULL CHECK (version > 0),
  PRIMARY KEY (account, revision),
  FOREIGN KEY (account, revision) REFERENCES creator_auth.submissions(account, revision) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS review_queue_assignee ON staff_auth.review_queue(assigned_to);
CREATE TABLE IF NOT EXISTS staff_auth.review_events (
  account uuid NOT NULL,
  revision integer NOT NULL,
  version integer NOT NULL,
  actor uuid NOT NULL REFERENCES staff_auth.grants(id),
  action text NOT NULL,
  assigned_to uuid REFERENCES staff_auth.grants(id),
  priority boolean NOT NULL,
  escalation text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account, revision, version),
  FOREIGN KEY (account, revision) REFERENCES staff_auth.review_queue(account, revision) ON DELETE CASCADE
);
COMMIT;
