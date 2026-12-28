BEGIN;
CREATE TABLE IF NOT EXISTS customer_auth.saved_profiles (
  customer uuid NOT NULL REFERENCES customer_auth.accounts(id) ON DELETE CASCADE,
  profile text NOT NULL CHECK (profile ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(profile) <= 100),
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (customer, profile)
);
COMMIT;
