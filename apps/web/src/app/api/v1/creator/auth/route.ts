import { verifyBot } from "../../../../../server/turnstile";
import { randomInt } from "node:crypto";
import { creatorContactAction, creatorReviewAction } from "@framesetu/operations-contracts";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { creatorAccountSave, creatorBusinessSave, creatorServicesSave, creatorPackagesSave, creatorPortfolioSave } from "@framesetu/operations-contracts";
import {
  allowedOrigin, browserLabel, cookie, digest, dummy, keyed, sendSms, test, token,
} from "../../../../../server/customer-auth";
import { creatorMode, creatorSessionName as sessionName, creatorAuth } from "../../../../../server/creator-auth";

const code = z.string().regex(/^\d{6}$/);
const actions = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("start"), mobile: z.string().regex(/^[6-9]\d{9}$/) }),
  z.strictObject({ action: z.literal("verify"), code }),
  z.strictObject({ action: z.literal("factor"), code, remember: z.boolean() }),
  z.strictObject({ action: z.literal("status") }),
  z.strictObject({ action: z.literal("navigation") }),
  z.strictObject({ action: z.literal("replaceTestFactor") }),
  creatorAccountSave,
  creatorBusinessSave,
  creatorServicesSave,
  creatorPackagesSave,
  creatorPortfolioSave,
  creatorContactAction,
  creatorReviewAction,
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("everywhere") }),
  z.strictObject({ action: z.literal("remove"), id: z.uuid() }),
]);
const challengeName = sessionName + "-code";
const deviceName = sessionName + "-device";

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (creatorMode === "closed") return reply({ status: "unavailable" }, 503);
  const origin = request.headers.get("origin");
  const permitted = allowedOrigin(origin) && (!test || origin === "http://localhost:3100" || origin === "http://localhost:3000");
  if (!permitted || request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ status: "blocked" }, 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  if (Number(request.headers.get("content-length")) > 9 * 1024 * 1024) return reply({ status: "invalid" }, 413);
  const parsed = actions.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ status: "invalid" }, 400);
  const input = parsed.data;
  // Next can resolve localhost to the loopback address used by the dev server.
  const loopback = ["localhost:3000", "127.0.0.1:3000"].includes(request.headers.get("host") ?? "");
  if (input.action === "replaceTestFactor" && (!dummy || origin !== "http://localhost:3000" ||
    !loopback || !process.env.FRAMESETU_TEST_PHONE)) {
    return reply({ status: "blocked" }, 403);
  }
  const session = request.cookies.get(sessionName)?.value;
  const challenge = request.cookies.get(challengeName)?.value;
  const credential = request.cookies.get(deviceName)?.value ?? token();
  const next = token();
  try {
    if ((input.action === "status" || input.action === "navigation" || input.action === "logout") && !session) return reply({ status: "guest" });
    if (input.action === "start" && test && "+91" + input.mobile !== process.env.FRAMESETU_TEST_PHONE) return reply({ status: "blocked" }, 403);
    if (input.action === "start" && !await verifyBot(request, "creator")) return reply({ status: "blocked" }, 403);
    const { db, issueCreatorCode, verifyCreatorCode, creatorSecurity } = await creatorAuth();
    if (input.action === "start") {
      const key = process.env.TWO_FACTOR_API_KEY?.trim();
      if (!dummy && !key) return reply({ status: "unavailable" }, 503);
      const code = String(randomInt(100000, 1000000));
      const result = await issueCreatorCode(db, keyed(`creator:${dummy ? "dev" : "sms"}:${input.mobile}`), digest(next), keyed("creator:" + next + code), input.mobile.slice(-4));
      if (result.status !== "code") return reply(result, 429);
      if (!dummy) await sendSms(key!, input.mobile, code);
      const response = reply(dummy ? { status: "code", devCode: code } : { status: "code" });
      response.cookies.set(challengeName, next, { ...cookie, maxAge: 300 });
      return response;
    }
    if (input.action === "verify") {
      if (!challenge) return reply({ status: "expired" }, 401);
      const result = await verifyCreatorCode(db, digest(challenge), keyed("creator:" + challenge + input.code), digest(next), digest(credential));
      if (result.status !== "factor" && result.status !== "signedIn") return reply(result);
      if (session) await creatorSecurity(db, digest(session), { action: "logout" }, keyed);
      const state = await creatorSecurity(db, digest(next), { action: "status" }, keyed, dummy ? "dummy" : "sms");
      const response = reply(state);
      response.cookies.set(challengeName, "", { ...cookie, maxAge: 0 });
      response.cookies.set(sessionName, next, { ...cookie, maxAge: state.status === "signedIn" ? 43200 : 300 });
      return response;
    }
    if (!session) return reply({ status: input.action === "replaceTestFactor" ? "expired" : "guest" });
    if (input.action === "replaceTestFactor") {
      const phone = keyed("creator:dev:" + process.env.FRAMESETU_TEST_PHONE!.slice(3));
      const result = await creatorSecurity(db, digest(session), { action: "replaceTestFactor", phone, version: digest(next) }, keyed, "dummy");
      if (result.status === "guest") return reply({ status: "expired" }, 401);
      return reply(result, result.status === "blocked" ? 403 : 200);
    }
    if ((input.action === "submitApplication" || input.action === "withdrawApplication") &&
      input.scope !== digest("creator-review:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "saveAccount" && input.scope !== digest("creator-account:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "saveBusiness" && input.scope !== digest("creator-business:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "saveServices" && input.scope !== digest("creator-services:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "savePackages" && input.scope !== digest("creator-packages:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "savePortfolio" && input.scope !== digest("creator-portfolio:" + session)) return reply({ status: "expired" }, 409);
    if (input.action === "startContact" || input.action === "verifyContact" || input.action === "saveContact") {
      if (input.scope !== digest("creator-contact:" + session)) return reply({ status: "expired" }, 409);
      if (input.action === "startContact") {
        if (!await verifyBot(request, "contact")) return reply({ status: "blocked" }, 403);
        if (test && "+91" + input.mobile !== process.env.FRAMESETU_TEST_PHONE) return reply({ status: "blocked" }, 403);
        const key = process.env.TWO_FACTOR_API_KEY?.trim();
        if (!dummy && !key) return reply({ status: "unavailable" }, 503);
        const code = String(randomInt(100000, 1000000));
        const result = await creatorSecurity(db, digest(session), { ...input, code }, keyed, dummy ? "dummy" : "sms");
        if (result.status !== "code") return reply(result, result.status === "limited" ? 429 : 409);
        if (!dummy) await sendSms(key!, input.mobile, code);
        return reply(dummy ? { status: "code", devCode: code } : { status: "code" });
      }
    }
    if (input.action === "navigation") {
      const result = await creatorSecurity(db, digest(session), input, keyed);
      return reply({ status: result.status === "signedIn" ? "signedIn" : "guest" });
    }
    const result = await creatorSecurity(db, digest(session), input.action === "factor"
      ? { ...input, next: digest(next), credential: digest(credential), label: browserLabel(request.headers.get("user-agent") ?? "") }
      : input, keyed, dummy ? "dummy" : "sms");
    if (input.action === "factor" && result.status === "signedIn") {
      const response = reply(await creatorSecurity(db, digest(next), { action: "status" }, keyed));
      response.cookies.set(sessionName, next, { ...cookie, maxAge: 43200 });
      if (input.remember) response.cookies.set(deviceName, credential, { ...cookie, maxAge: 2592000 });
      return response;
    }
    const response = reply(result, result.status === "conflict" ? 409 : result.status === "invalid" ? 400 : 200);
    if (result.status === "guest" || (result.status === "expired" && input.action !== "verifyContact")) response.cookies.set(sessionName, "", { ...cookie, maxAge: 0 });
    if (input.action === "everywhere" && result.status === "guest") response.cookies.set(deviceName, "", { ...cookie, maxAge: 0 });
    return response;
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
