import type { PilotEnquiry } from "@framesetu/contracts";

type Selection = Pick<PilotEnquiry, "id" | "recipients">;
type Action = { action: "list" } | ({ action: "save" } & Selection) | { action: "remove"; id: string };
type Result = { enquiries: PilotEnquiry[]; scope: string };

export async function pilotRequest(action: Action, scope?: string, bot?: string): Promise<Result> {
  const response = await fetch("/api/v1/customer/enquiries", {
    method: "POST", headers: { "Content-Type": "application/json", ...(bot && { "x-turnstile-token": bot }) }, cache: "no-store",
    body: JSON.stringify({ ...action, scope }), signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401) throw new Error("Sign in again to access your test enquiries.");
  if (response.status === 403) throw new Error("Please retry the security check.");
  if (response.status === 409) throw new Error("Check your session or remove an older sample. You can keep up to 30.");
  if (!response.ok) throw new Error("Test enquiries are temporarily unavailable. Try again.");
  return response.json() as Promise<Result>;
}
