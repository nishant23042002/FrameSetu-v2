import type { createDatabase } from "../../packages/database/src/index";
export { staffAccess } from "../../apps/functions/src/staff-access";

let fixture: ReturnType<typeof createDatabase> | undefined;
export function bindTestDatabase(db: ReturnType<typeof createDatabase>) {
  fixture = db;
}

export function localDatabase() {
  if (!fixture) throw new Error("Missing disposable database");
  return fixture;
}
export { customerOperation } from "../../apps/functions/src/customer";
export { hostedDatabase, allowRequest } from "../../apps/functions/src/hosted";
