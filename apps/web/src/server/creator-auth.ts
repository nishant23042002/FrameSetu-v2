import "server-only";
import { dummy, localPassword, secure, enabled, test } from "./customer-auth";

import { pilot } from "../showcase";

export const creatorMode = pilot ? "closed" : test || (enabled && secure) ? "sms" : dummy ? "dummy" : "closed";
export const creatorSessionName = secure ? "__Host-fs-creator" : test ? "fs-sms-test-creator" : "fs-dev-creator";

export async function creatorAuth() {
  if (creatorMode === "closed") throw new Error("Creator authentication unavailable");
  const functions = await import("@framesetu/functions");
  return { ...functions, db: secure ? functions.hostedDatabase("creator") : functions.localDatabase(localPassword()) };
}
