BEGIN;
CREATE TABLE IF NOT EXISTS creator_auth.preparation (
  account uuid NOT NULL REFERENCES creator_auth.accounts(id) ON DELETE CASCADE,
  step text NOT NULL CHECK (step IN ('account', 'business', 'services', 'packages', 'portfolio', 'contact', 'review')),
  PRIMARY KEY (account, step)
);
COMMIT;
