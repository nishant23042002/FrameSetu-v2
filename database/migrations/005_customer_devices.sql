BEGIN;
CREATE TABLE IF NOT EXISTS customer_auth.devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer uuid NOT NULL REFERENCES customer_auth.accounts(id),
  credential text NOT NULL,
  UNIQUE (customer, credential),
  label text NOT NULL,
  confirmed_at timestamptz NOT NULL DEFAULT now(),
  last_used timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days'
);
CREATE INDEX IF NOT EXISTS devices_customer ON customer_auth.devices(customer);
ALTER TABLE customer_auth.sessions ADD COLUMN IF NOT EXISTS device uuid REFERENCES customer_auth.devices(id) ON DELETE CASCADE;
ALTER TABLE customer_auth.sessions ADD COLUMN IF NOT EXISTS pairing text;
ALTER TABLE customer_auth.sessions ADD COLUMN IF NOT EXISTS pending_credential text;
ALTER TABLE customer_auth.sessions ADD COLUMN IF NOT EXISTS label text;
ALTER TABLE customer_auth.sessions ADD COLUMN IF NOT EXISTS approved_at timestamptz;
CREATE INDEX IF NOT EXISTS sessions_customer ON customer_auth.sessions(customer);
COMMIT;
