BEGIN;
ALTER TABLE customer_auth.accounts
  ADD COLUMN IF NOT EXISTS reminders boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reviews boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS area_alerts boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS news boolean NOT NULL DEFAULT false;
COMMIT;
