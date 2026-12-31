import type { PoolConfig } from "pg";

export type RuntimeRole = "customer" | "creator" | "staff" | "operations";
type Role = RuntimeRole | "migration" | "backup";

export function databaseRegion(env: Record<string, string | undefined>) {
  const region = env.FRAMESETU_DB_REGION ?? "ap-south-1";
  if (region === "ap-south-1" || (region === "ap-southeast-1" && env.FRAMESETU_SINGAPORE_REVIEW === "verified")) {
    return region;
  }
  throw new Error("Unapproved PostgreSQL region");
}

export function neonConnection(value: string | undefined, role: Role, region = "ap-south-1"): PoolConfig {
  const direct = role === "migration" || role === "backup";
  const invalid = () => { throw new Error("Invalid Neon PostgreSQL configuration for " + role); };
  if (!value || value.trim() !== value) return invalid();
  try {
    const url = new URL(value);
    const endpoint = url.hostname.match(/^(ep-[a-z0-9-]+)\.(?:c-\d+\.)?(ap-south-1|ap-southeast-1)\.aws\.neon\.tech$/);
    if (!endpoint || endpoint[2] !== region || endpoint[1]!.endsWith("-pooler") === direct ||
      !["postgres:", "postgresql:"].includes(url.protocol) || (url.port && url.port !== "5432") ||
      url.username !== "fs_" + role || !url.password || !/^\/[a-zA-Z0-9_]+$/.test(url.pathname) ||
      url.hash || [...url.searchParams.keys()].some(key => !["sslmode", "channel_binding"].includes(key)) ||
      !["require", "verify-full"].includes(url.searchParams.get("sslmode") ?? "") ||
      url.searchParams.getAll("sslmode").length !== 1 || url.searchParams.getAll("channel_binding").length > 1 ||
      (url.searchParams.has("channel_binding") && url.searchParams.get("channel_binding") !== "require")) return invalid();
    // Never pass a connection string to pg. Its sslmode parser can override explicit TLS options.
    return {
      host: url.hostname, port: 5432, database: url.pathname.slice(1), user: url.username,
      password: decodeURIComponent(url.password), ssl: { rejectUnauthorized: true, servername: url.hostname },
      enableChannelBinding: true, max: direct ? 1 : 2, idleTimeoutMillis: 5000,
      query_timeout: 15000, connectionTimeoutMillis: 8000, allowExitOnIdle: true, maxLifetimeSeconds: 300,
    };
  } catch {
    return invalid();
  }
}

export function runtimeConnections(env: Record<string, string | undefined>, pilot: boolean): Partial<Record<RuntimeRole, PoolConfig>> {
  const region = databaseRegion(env);
  const customer = neonConnection(env.DATABASE_URL, "customer", region);
  if (pilot) return { customer };
  const roles = {
    customer, creator: neonConnection(env.CREATOR_DATABASE_URL, "creator", region),
    staff: neonConnection(env.STAFF_DATABASE_URL, "staff", region),
    operations: neonConnection(env.OPERATIONS_DATABASE_URL, "operations", region),
  };
  if (Object.values(roles).some(item => item.host !== customer.host || item.database !== customer.database) ||
    new Set(Object.values(roles).map(item => item.password)).size !== 4) {
    throw new Error("Expected distinct runtime credentials on the same database branch");
  }
  return roles;
}
