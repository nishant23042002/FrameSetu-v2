import { Kysely, PostgresDialect } from "kysely";
import { Pool, type PoolConfig } from "pg";
export { sql } from "kysely";

// Stage 1 has no application tables. Only the local probe opens a connection.
export function createDatabase(config: PoolConfig) {
  return new Kysely<Record<string, never>>({
    dialect: new PostgresDialect({ pool: new Pool(config) }),
  });
}
