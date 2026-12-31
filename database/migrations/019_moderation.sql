BEGIN;
CREATE TABLE IF NOT EXISTS staff_auth.moderation_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target text NOT NULL CHECK (target IN ('Profile','Asset','Review','Complaint')),
  subject text NOT NULL,
  category text NOT NULL,
  evidence text NOT NULL,
  summary text NOT NULL,
  sample boolean NOT NULL DEFAULT false,
  urgent boolean NOT NULL,
  restricted boolean NOT NULL,
  stage text NOT NULL CHECK (stage IN ('received','investigating','decided','appeal','resolved')),
  assignee uuid REFERENCES staff_auth.grants(id),
  decided_by uuid REFERENCES staff_auth.accounts(id),
  version int NOT NULL DEFAULT 1,
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS moderation_assignee ON staff_auth.moderation_cases(assignee, stage);
CREATE TABLE IF NOT EXISTS staff_auth.moderation_events (
  case_id uuid NOT NULL REFERENCES staff_auth.moderation_cases(id),
  version int NOT NULL,
  actor uuid NOT NULL REFERENCES staff_auth.accounts(id),
  action text NOT NULL,
  reason text NOT NULL,
  restricted boolean NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (case_id, version)
);
COMMIT;
