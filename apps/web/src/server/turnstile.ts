import "server-only";
import { isIP } from "node:net";
import { readEnvironment } from "./environment";
import { keyed, secure } from "./customer-auth";

const environment = readEnvironment(process.env);

export async function verifyBot(request: Request, action: "customer" | "creator" | "contact" | "enquiry") {
  if (!secure) return true;
  const token = request.headers.get("x-turnstile-token");
  const ip = request.headers.get("x-vercel-forwarded-for");
  if (!token || token.length > 2048 || !ip || !isIP(ip)) return false;
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: ip }),
  });
  if (!response.ok) return false;
  const result = await response.json();
  if (result.success !== true || result.action !== action ||
    result.hostname !== new URL(environment.publicOrigin).hostname) return false;
  const { hostedDatabase, allowRequest } = await import("@framesetu/functions");
  const role = action === "creator" || action === "contact" ? "creator" : "customer";
  return allowRequest(hostedDatabase(role), keyed("quota:" + role + ":" + ip), action === "enquiry");
}
