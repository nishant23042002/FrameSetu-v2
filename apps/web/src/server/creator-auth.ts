import "server-only";
import { dummy, localPassword, test } from "./customer-auth";

export const creatorMode = test ? "sms" : dummy ? "dummy" : "closed";
export const creatorSessionName = test ? "fs-sms-test-creator" : "fs-dev-creator";

export async function localCreatorAuth() {
  if (creatorMode === "closed") throw new Error("Creator preview disabled");
  const functions = await import("@framesetu/functions");
  return { ...functions, db: functions.localDatabase(localPassword()) };
}
