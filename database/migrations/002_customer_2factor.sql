BEGIN;
ALTER TABLE customer_auth.challenges DROP CONSTRAINT challenges_mode_check;
UPDATE customer_auth.challenges SET mode = '2factor', consumed = true, proof = ''
WHERE mode NOT IN ('dev', '2factor');
ALTER TABLE customer_auth.challenges ADD CONSTRAINT challenges_mode_check CHECK (mode IN ('dev', '2factor'));
COMMIT;
