import { NextRequest, NextResponse } from "next/server";
import { verifyBot } from "../../../../../server/turnstile";
import { z } from "zod";
import {
  allowedOrigin, browserIdentity, challengeName, cookie, deviceName, digest, enabled, operation, secure, sessionName, start, token, verify,
} from "../../../../../server/customer-auth";

const inputs = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("start"), mobile: z.string().regex(/^[6-9][0-9]{9}$/) }),
  z.strictObject({ action: z.literal("verify"), code: z.string().regex(/^[0-9]{6}$/) }),
  z.strictObject({ action: z.literal("register"), name: z.string().trim().max(80), terms: z.literal(true) }),
  z.strictObject({ action: z.literal("status") }),
  z.strictObject({ action: z.literal("logout") }),
]);

function reply(body: { status: string; devCode?: string; retryAfter?: number }, status = 200) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (body.retryAfter) headers.set("Retry-After", String(body.retryAfter));
  return NextResponse.json(body, { status, headers });
}

export async function POST(request: NextRequest) {
  if (!allowedOrigin(request.headers.get("origin")) || request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ status: "blocked" }, 403);
  }
  if (!enabled) return reply({ status: "unavailable" }, 503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  const body = inputs.safeParse(await request.json().catch(() => null));
  if (!body.success) return reply({ status: "invalid" }, 400);
  const input = body.data;
  const session = request.cookies.get(sessionName)?.value;
  const challenge = request.cookies.get(challengeName)?.value;
  try {
    if (input.action === "status") {
      return reply(session ? await operation({ operation: "status", token: digest(session) }) : { status: "guest" });
    }
    if (input.action === "logout") {
      for (const key of [session, challenge]) {
        if (key) await operation({ operation: "logout", token: digest(key) });
      }
      const response = reply({ status: "guest" });
      for (const name of [sessionName, challengeName]) response.cookies.set(name, "", { ...cookie, maxAge: 0 });
      return response;
    }
    if (input.action === "start") {
      const next = token();
      const client = secure ? request.headers.get("x-vercel-forwarded-for") : "local";
      if (!client) return reply({ status: "unavailable" }, 503);
      if (!await verifyBot(request, "customer")) return reply({ status: "blocked" }, 403);
      const result = await start(input.mobile, client, next);
      const response = reply(result, result.status === "limited" ? 429 : result.status === "blocked" ? 403 : 200);
      if (result.status === "ok") response.cookies.set(challengeName, next, { ...cookie, maxAge: 300 });
      return response;
    }
    if (!challenge) return reply({ status: "expired" }, 401);
    const next = token();
    const credential = request.cookies.get(deviceName)?.value ?? token();
    const browser = browserIdentity(request.headers.get("user-agent") ?? "", credential, next);
    const result = input.action === "verify"
      ? await verify(challenge, input.code, next, browser)
      : await operation({ operation: "register", token: digest(challenge), session: digest(next), name: input.name, terms: true, ...browser });
    const response = reply(result);
    if (result.status === "signedIn" || result.status === "pending") {
      if (session) await operation({ operation: "logout", token: digest(session) });
      response.cookies.set(challengeName, "", { ...cookie, maxAge: 0 });
      response.cookies.set(sessionName, next, { ...cookie, maxAge: result.status === "pending" ? 300 : 43200 });
      response.cookies.set(deviceName, credential, { ...cookie, maxAge: 2592000 });
    }
    return response;
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
