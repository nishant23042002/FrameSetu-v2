BEGIN;
CREATE TABLE IF NOT EXISTS customer_auth.pilot_enquiries (
  customer uuid NOT NULL REFERENCES customer_auth.accounts(id) ON DELETE CASCADE,
  id uuid NOT NULL,
  recipients jsonb NOT NULL CHECK (jsonb_typeof(recipients) = 'array' AND jsonb_array_length(recipients) BETWEEN 1 AND 3),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (customer, id)
);
COMMIT;
