-- Access for the customer-only pilot. Run as fs_migration after `pnpm db:hosted --apply`, and again after any
-- later migration. Safe to run again. Needs the logins from pilot-roles.sql.
-- Creator, staff and operations access is not part of the pilot; see runtime-grants.sql.
BEGIN;
REVOKE ALL ON SCHEMA customer_auth, creator_auth, staff_auth, operations FROM PUBLIC;

GRANT USAGE ON SCHEMA customer_auth, operations TO fs_customer;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA customer_auth TO fs_customer;
-- The bot check counts requests here.
GRANT SELECT, INSERT ON operations.request_limits TO fs_customer;

-- Read-only, for backups.
GRANT USAGE ON SCHEMA customer_auth, creator_auth, staff_auth, operations TO fs_backup;
GRANT SELECT ON ALL TABLES IN SCHEMA customer_auth, creator_auth, staff_auth, operations TO fs_backup;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA customer_auth, creator_auth, staff_auth, operations TO fs_backup;
GRANT SELECT ON public.schema_migrations TO fs_backup;

-- Actor-specific data is scoped by the transaction, never by a client-supplied account.
ALTER TABLE customer_auth.pilot_enquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_samples ON customer_auth.pilot_enquiries;
CREATE POLICY own_samples ON customer_auth.pilot_enquiries TO fs_customer
  USING (customer::text = current_setting('framesetu.customer', true));
ALTER TABLE customer_auth.saved_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_saves ON customer_auth.saved_profiles;
CREATE POLICY own_saves ON customer_auth.saved_profiles TO fs_customer
  USING (customer::text = current_setting('framesetu.customer', true));
COMMIT;
