import { sql, type createDatabase } from "@framesetu/database";

type Database = ReturnType<typeof createDatabase>;
type Outcome = "challenge" | "failure" | "blocked" | "verified";

// The local staff service has one trusted source. Never derive a client identity from forwarded headers.
export async function signInLimit(db: Database, email: string, keyed: (value: string) => string) {
  const identity = keyed("staff-sign-in:" + email);
  const source = keyed("staff-source:local-loopback");
  const { rows: [limits] } = await sql<{ failures: number; blocked: boolean; recent: number }>`
    SELECT count(*) FILTER (WHERE outcome = 'failure')::int AS failures,
      coalesce(max(retry_at) > now(), false) AS blocked,
      (SELECT count(*)::int FROM staff_auth.sign_in_events WHERE source_key = ${source}
        AND occurred_at > now() - interval '1 minute' AND outcome <> 'blocked') AS recent
    FROM staff_auth.sign_in_events
    WHERE identity_key = ${identity} AND occurred_at > now() - interval '1 day'
      AND id > coalesce((SELECT max(id) FROM staff_auth.sign_in_events
        WHERE identity_key = ${identity} AND outcome = 'verified'), 0)`.execute(db);
  const record = async (outcome: Outcome) => {
    const failures = limits!.failures + 1;
    const wait = outcome === "failure" && failures % 5 === 0
      ? Math.min(1800, 300 * 2 ** (failures / 5 - 1)) : 0;
    await sql`INSERT INTO staff_auth.sign_in_events (identity_key, source_key, outcome, retry_at)
      VALUES (${identity}, ${source}, ${outcome}, CASE WHEN ${wait}::int > 0 THEN now() + ${wait}::int * interval '1 second' END)`.execute(db);
  };
  return { blocked: limits!.blocked || limits!.recent >= 30, record };
}
