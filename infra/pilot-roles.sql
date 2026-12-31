-- Logins for the customer pilot. Run as the database owner before the first migration. Safe to run again.
-- Create them with this file, never in the Neon console, CLI or API: roles made there join neon_superuser
-- and bypass row security.
--
-- No passwords are set here. Afterwards, in psql, give each login a different random password of at least
-- 60 bits. Neon rejects pre-hashed passwords, so psql's \password does not work:
--   \prompt 'Password for fs_customer: ' pw
--   ALTER ROLE fs_customer PASSWORD :'pw';
BEGIN;
DO $$
DECLARE
  login text;
  logins CONSTANT text[] := ARRAY['fs_migration', 'fs_customer', 'fs_backup'];
BEGIN
  IF EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.member WHERE r.rolname = ANY (logins)) THEN
    RAISE EXCEPTION 'A pilot login belongs to another role. Delete it and create it with this file.';
  END IF;
  FOREACH login IN ARRAY logins LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = login) THEN
      EXECUTE format('CREATE ROLE %I LOGIN NOINHERIT', login);
    END IF;
  END LOOP;
  EXECUTE format('GRANT CREATE ON DATABASE %I TO fs_migration', current_database());
END $$;

-- The migration history lives in public, where new logins cannot create tables by default.
GRANT CREATE ON SCHEMA public TO fs_migration;

-- A backup must include rows protected by row security. The grants files give this login read access only.
ALTER ROLE fs_backup BYPASSRLS;

ALTER ROLE fs_customer SET statement_timeout = '10s';
ALTER ROLE fs_customer SET lock_timeout = '5s';
ALTER ROLE fs_customer SET idle_in_transaction_session_timeout = '15s';
COMMIT;
