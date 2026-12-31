BEGIN;
CREATE TABLE IF NOT EXISTS staff_auth.sign_in_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  identity_key text NOT NULL,
  source_key text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('challenge','failure','blocked','verified')),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  retry_at timestamptz
);
CREATE INDEX IF NOT EXISTS staff_sign_in_identity ON staff_auth.sign_in_events(identity_key, id DESC);
CREATE INDEX IF NOT EXISTS staff_sign_in_source ON staff_auth.sign_in_events(source_key, occurred_at DESC);
COMMIT;
