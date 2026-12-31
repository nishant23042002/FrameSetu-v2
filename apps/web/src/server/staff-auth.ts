import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { digest, keyed, localPassword, token } from "./customer-auth";
import { readEnvironment } from "./environment";
import type { ModerationRequest, QueueRequest, StaffAction, StaffState, VerificationRequest } from "@framesetu/operations-contracts";

const environment = readEnvironment(process.env);
const origin = new URL(environment.staffOrigin);

const hosted = environment.operational;
export const staffCookie = hosted ? "__Host-fs-staff" : "fs-dev-staff";
export const proofCookie = hosted ? "__Host-fs-proof" : "fs-dev-proof";
export const staffCookieOptions = { path: "/", httpOnly: true, sameSite: "strict" as const, secure: origin.protocol === "https:" };

const enabled = hosted || !environment.pilot && origin.hostname === "staff.localhost" && process.env.NODE_ENV === "development" && environment.environment === "local" &&
  !process.env.VERCEL_ENV && process.env.FRAMESETU_SHOWCASE !== "1";

export function staffHost(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  const forwardedHost = headers.get("x-forwarded-host");
  return enabled && headers.get("host") === origin.host &&
    (!forwardedHost || forwardedHost === origin.host) &&
    (hosted || !forwarded || ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(forwarded));
}

export function staffRequest(headers: Headers) {
  return staffHost(headers) && headers.get("origin") === origin.origin && headers.get("sec-fetch-site") !== "cross-site";
}

const issuer = hosted ? "https://" + process.env.STAFF_ACCESS_TEAM : "";
const keys = hosted ? createRemoteJWKSet(new URL(issuer + "/cdn-cgi/access/certs"), { timeoutDuration: 4000 }) : undefined;

async function workforceIdentity() {
  const { headers } = await import("next/headers");
  const request = await headers();
  const assertion = request.get("cf-access-jwt-assertion");
  if (!staffHost(request) || !assertion || !keys) throw new Error("Workforce access denied");
  const { payload } = await jwtVerify(assertion, keys, {
    issuer, audience: process.env.STAFF_ACCESS_AUDIENCE, algorithms: ["RS256"],
    requiredClaims: ["exp", "iat", "sub", "email"], maxTokenAge: "8h",
  });
  if (typeof payload.email !== "string" || !payload.sub || payload.type !== "app") throw new Error("Workforce access denied");
  return { email: payload.email.toLowerCase(), subject: payload.sub };
}

export async function staffOperation(input: StaffAction | QueueRequest | VerificationRequest | ModerationRequest | { action: "status" | "workspace" | "team" }, current?: string, ticket?: string): Promise<{
  state: StaffState;
  credential?: string;
  proof?: string;
}> {
  if (!enabled) return { state: { status: "unavailable" } };
  const workforce = hosted ? await workforceIdentity() : undefined;
  const { staffAccess, localDatabase, hostedDatabase } = await import("@framesetu/functions");
  const db = hosted ? hostedDatabase("staff") : localDatabase(localPassword());
  const next = token();
  const hash = (value?: string) => value && /^[A-Za-z0-9_-]{43}$/.test(value) ? digest(value) : "";
  const state = await staffAccess(db, input, {
    origin: origin.origin, current: hash(current), ticket: hash(ticket), next: digest(next), keyed, digest, workforce,
  });
  return { state, ...(state.status === "challenge" && { proof: next }),
    ...(input.action === "finish" && state.status === "signedIn" && { credential: next }) };
}
