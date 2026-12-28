import { Kysely, PostgresDialect } from "kysely";
import { Pool, type PoolConfig } from "pg";
export { sql } from "kysely";

export function createDatabase(config: PoolConfig) {
  return new Kysely<Record<string, never>>({
    dialect: new PostgresDialect({ pool: new Pool(config) }),
  });
}
