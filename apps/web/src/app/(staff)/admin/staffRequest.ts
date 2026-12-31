import type { StaffAction, StaffOperation, StaffState } from "@framesetu/operations-contracts";

export async function request(input: StaffAction): Promise<StaffState> {
  try {
    const response = await fetch("/api/v1/staff/auth", {
      method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input), signal: AbortSignal.timeout(15000),
    });
    return await response.json() as StaffState;
  } catch {
    return { status: "unavailable" };
  }
}

export async function verifyPasskey(operation: StaffOperation): Promise<StaffState> {
  const { startAuthentication, startRegistration, browserSupportsWebAuthn } = await import("@simplewebauthn/browser");
  if (!window.isSecureContext || !browserSupportsWebAuthn()) throw new Error("Use a passkey-enabled browser on the staff domain.");
  let state = await request({ action: "begin", operation });
  while (state.status === "challenge") {
    const response = state.registration
      ? await startRegistration({ optionsJSON: state.options as Parameters<typeof startRegistration>[0]["optionsJSON"] })
      : await startAuthentication({ optionsJSON: state.options as Parameters<typeof startAuthentication>[0]["optionsJSON"] });
    state = await request({ action: "finish", response });
  }
  return state;
}
