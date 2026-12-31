BEGIN;
ALTER TABLE staff_auth.accounts ADD COLUMN workforce_subject text UNIQUE;
CREATE SCHEMA operations;
REVOKE ALL ON SCHEMA operations FROM PUBLIC;

CREATE TABLE operations.request_limits (
  client text NOT NULL,
  enquiry boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX request_limits_recent ON operations.request_limits (client, enquiry, created_at);

-- Only an independently authorised publication process may grant or extend access.
CREATE TABLE operations.publications (
  account uuid PRIMARY KEY REFERENCES creator_auth.accounts(id),
  revision integer NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT false,
  suspended boolean NOT NULL DEFAULT true,
  entitlement_end timestamptz,
  FOREIGN KEY (account, revision) REFERENCES creator_auth.submissions(account, revision)
);
CREATE TABLE operations.media (
  id uuid PRIMARY KEY,
  account uuid NOT NULL,
  revision integer NOT NULL,
  consent_until timestamptz,
  withdrawn_at timestamptz,
  screened_at timestamptz,
  service_eligible boolean NOT NULL DEFAULT false,
  FOREIGN KEY (account, revision) REFERENCES creator_auth.submissions(account, revision)
);

CREATE TABLE operations.email_permissions (
  id uuid PRIMARY KEY,
  account uuid REFERENCES creator_auth.accounts(id),
  purpose text NOT NULL,
  recipient_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);
CREATE TABLE operations.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dedupe_key text UNIQUE NOT NULL,
  permission uuid NOT NULL REFERENCES operations.email_permissions(id),
  payload text NOT NULL,
  state text NOT NULL DEFAULT 'ready' CHECK (state IN ('ready','leased','sending','sent','cancelled','review')),
  available_at timestamptz NOT NULL DEFAULT now(),
  lease_until timestamptz,
  lease_token uuid,
  attempts integer NOT NULL DEFAULT 0,
  provider_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX jobs_due ON operations.jobs (available_at, id) WHERE state IN ('ready','leased');

CREATE TABLE operations.renewal_offers (
  id uuid PRIMARY KEY,
  account uuid NOT NULL REFERENCES operations.publications(account),
  base_paise integer NOT NULL CHECK (base_paise = 99900),
  tax_paise integer NOT NULL CHECK (tax_paise >= 0),
  tax_version text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);
CREATE TABLE operations.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer uuid UNIQUE NOT NULL REFERENCES operations.renewal_offers(id),
  account uuid NOT NULL REFERENCES operations.publications(account),
  amount integer NOT NULL CHECK (amount > 0),
  provider_order text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_pending_renewal ON operations.orders (account);
CREATE TABLE operations.payment_events (
  event_id text PRIMARY KEY,
  payload_hash text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE operations.captures (
  payment text PRIMARY KEY,
  provider_order text NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  currency text NOT NULL,
  state text NOT NULL CHECK (state IN ('reconcile','review')),
  captured_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
