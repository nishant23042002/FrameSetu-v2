-- Run as the migration owner on an isolated branch after provisioning distinct logins. Safe to run again.
-- Needs fs_customer, fs_creator, fs_staff, fs_operations and fs_backup. The customer pilot uses pilot-grants.sql.
-- No runtime role may inherit ownership, BYPASSRLS, database creation or another role.
-- fs_backup is not a runtime role: it reads only, and needs BYPASSRLS to dump row-secured tables.
BEGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA customer_auth, creator_auth, staff_auth, operations FROM PUBLIC;
GRANT USAGE ON SCHEMA customer_auth TO fs_customer;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA customer_auth TO fs_customer;
GRANT USAGE ON SCHEMA creator_auth, staff_auth TO fs_creator, fs_staff;
GRANT SELECT, INSERT, UPDATE, DELETE ON creator_auth.accounts, creator_auth.codes, creator_auth.devices,
  creator_auth.sessions, creator_auth.account_drafts, creator_auth.business_drafts, creator_auth.service_drafts,
  creator_auth.package_drafts, creator_auth.portfolio_drafts, creator_auth.portfolio_projects,
  creator_auth.contact_codes, creator_auth.contact_drafts, creator_auth.preparation TO fs_creator;
GRANT SELECT, INSERT, UPDATE (withdrawn_at) ON creator_auth.submissions TO fs_creator;
GRANT SELECT (account, revision, decision, reason, decided_at) ON staff_auth.verifications TO fs_creator;
GRANT SELECT, UPDATE (outcome) ON creator_auth.submissions TO fs_staff;
GRANT INSERT, SELECT ON creator_auth.studio_access TO fs_staff;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA staff_auth TO fs_staff;
REVOKE UPDATE, DELETE ON staff_auth.audit, staff_auth.review_events, staff_auth.moderation_events,
  staff_auth.verifications FROM fs_staff;
REVOKE UPDATE ON staff_auth.accounts FROM fs_staff;
GRANT UPDATE (access_version, invite_digest, invite_expires, disabled_at, password_hash, factor_version, last_step) ON staff_auth.accounts TO fs_staff;

GRANT USAGE ON SCHEMA operations TO fs_customer, fs_creator, fs_operations;
GRANT SELECT, INSERT ON operations.request_limits TO fs_customer, fs_creator;
GRANT DELETE ON operations.request_limits TO fs_operations;
GRANT SELECT ON operations.publications, operations.media, operations.email_permissions,
  operations.renewal_offers TO fs_operations;
GRANT SELECT, INSERT, UPDATE ON operations.jobs, operations.orders TO fs_operations;
GRANT SELECT, INSERT ON operations.payment_events, operations.captures TO fs_operations;
GRANT USAGE ON SCHEMA creator_auth TO fs_operations;
GRANT SELECT (account, revision, outcome, withdrawn_at, archived_at) ON creator_auth.submissions TO fs_operations;
GRANT SELECT (account, revision) ON creator_auth.studio_access TO fs_operations;
GRANT SELECT (token, account, verified_at, created, last_seen) ON creator_auth.sessions TO fs_operations;
GRANT SELECT ON operations.email_permissions TO fs_creator;
GRANT INSERT ON operations.jobs TO fs_creator;
GRANT SELECT (dedupe_key) ON operations.jobs TO fs_creator;
GRANT SELECT, INSERT ON operations.media TO fs_creator;
GRANT UPDATE (withdrawn_at) ON operations.media TO fs_creator;
GRANT SELECT (account, revision) ON creator_auth.studio_access TO fs_creator;
GRANT USAGE ON SCHEMA operations TO fs_staff;
GRANT SELECT, INSERT ON operations.jobs TO fs_staff;
GRANT SELECT ON operations.email_permissions TO fs_staff;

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
ALTER TABLE creator_auth.submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_submissions ON creator_auth.submissions;
CREATE POLICY own_submissions ON creator_auth.submissions TO fs_creator
  USING (account::text = current_setting('framesetu.creator', true));
DROP POLICY IF EXISTS review_submissions ON creator_auth.submissions;
CREATE POLICY review_submissions ON creator_auth.submissions TO fs_staff USING (true);
DROP POLICY IF EXISTS public_status ON creator_auth.submissions;
CREATE POLICY public_status ON creator_auth.submissions FOR SELECT TO fs_operations USING (true);
ALTER TABLE staff_auth.verifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_outcomes ON staff_auth.verifications;
CREATE POLICY own_outcomes ON staff_auth.verifications FOR SELECT TO fs_creator
  USING (account::text = current_setting('framesetu.creator', true) AND decision <> 'recommend');
DROP POLICY IF EXISTS staff_decisions ON staff_auth.verifications;
CREATE POLICY staff_decisions ON staff_auth.verifications TO fs_staff USING (true);
ALTER TABLE operations.email_permissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_email ON operations.email_permissions;
CREATE POLICY own_email ON operations.email_permissions FOR SELECT TO fs_creator
  USING (account::text = current_setting('framesetu.creator', true));
DROP POLICY IF EXISTS dispatch_permissions ON operations.email_permissions;
CREATE POLICY dispatch_permissions ON operations.email_permissions FOR SELECT TO fs_operations USING (true);
ALTER TABLE operations.media ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_assets ON operations.media;
CREATE POLICY own_assets ON operations.media TO fs_creator USING (account::text = current_setting('framesetu.creator', true));
DROP POLICY IF EXISTS delivery ON operations.media;
CREATE POLICY delivery ON operations.media FOR SELECT TO fs_operations USING (true);
COMMIT;
