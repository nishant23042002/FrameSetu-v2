// Types only: they are erased when built, so nothing from the contracts package reaches the browser.
// eslint-disable-next-line no-restricted-imports
import type { CreatorAccount, creatorAccountSave } from "@framesetu/operations-contracts";
import type { z } from "zod";

type State = {
  status: "guest" | "code" | "setup" | "factor" | "signedIn";
  setupKey?: string;
  setupUri?: string;
  expiresIn?: number;
  devCode?: string;
  prepared?: string[];
  draft?: CreatorAccount;
  devices?: { id: string; label: string; current: boolean; active: boolean; lastUsed: string }[];
};
export type CreatorAction = { action: "start"; mobile: string } | { action: "verify"; code: string }
  | z.infer<typeof creatorAccountSave>
  | { action: "factor"; code: string; remember: boolean } | { action: "remove"; id: string }
  | { action: "prepare"; step: string; ready: boolean; scope: string }
  | { action: "status" | "logout" | "everywhere" | "replaceTestFactor" };
type Result = State | { status: "wrong"; attemptsLeft?: number } | { status: "expired" } | { status: "limited"; retryAfter?: number }
  | { status: "unavailable" } | { status: "blocked" } | { status: "conflict" };

export async function creatorRequest(body: CreatorAction): Promise<Result> {
  try {
    const response = await fetch("/api/v1/creator/auth", {
      method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
    });
    return await response.json() as Result;
  } catch {
    return { status: "unavailable" };
  }
}
