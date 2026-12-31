// Types only: they are erased when built, so nothing from the contracts package reaches the browser.
// eslint-disable-next-line no-restricted-imports
import type { CreatorAccount, CreatorBusiness, CreatorServices, CreatorPackages, Portfolio, creatorAccountSave, creatorBusinessSave, creatorServicesSave, creatorPackagesSave, creatorPortfolioSave } from "@framesetu/operations-contracts";
import type { z } from "zod";
// eslint-disable-next-line no-restricted-imports
import type { CreatorContact, CreatorContactAction, CreatorReviewAction, Submission } from "@framesetu/operations-contracts";

type State = {
  status: "guest" | "code" | "setup" | "factor" | "signedIn";
  setupKey?: string;
  setupUri?: string;
  expiresIn?: number;
  devCode?: string;
  prepared?: string[];
  submitted?: Submission;
  draft?: CreatorAccount;
  business?: CreatorBusiness;
  services?: CreatorServices;
  packages?: CreatorPackages;
  portfolio?: Portfolio;
  contact?: CreatorContact;
  devices?: { id: string; label: string; current: boolean; active: boolean; lastUsed: string }[];
};
export type CreatorAction = { action: "start"; mobile: string } | { action: "verify"; code: string }
  | z.infer<typeof creatorAccountSave>
  | z.infer<typeof creatorBusinessSave>
  | z.infer<typeof creatorServicesSave>
  | z.infer<typeof creatorPackagesSave>
  | z.infer<typeof creatorPortfolioSave>
  | CreatorContactAction
  | { action: "factor"; code: string; remember: boolean } | { action: "remove"; id: string }
  | CreatorReviewAction
  | { action: "status" | "logout" | "everywhere" | "replaceTestFactor" };
type Result = State | { status: "wrong"; attemptsLeft?: number } | { status: "expired" } | { status: "limited"; retryAfter?: number }
  | { status: "unavailable" } | { status: "blocked" } | { status: "conflict" } | { status: "invalid" };

export async function creatorRequest(body: CreatorAction, bot?: string): Promise<Result> {
  try {
    const response = await fetch("/api/v1/creator/auth", {
      method: "POST", cache: "no-store", headers: { "Content-Type": "application/json", ...(bot && { "x-turnstile-token": bot }) },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
    });
    return await response.json() as Result;
  } catch {
    return { status: "unavailable" };
  }
}
