import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  allowedOrigin, challengeName, cookie, deviceName, digest, enabled, operation, sessionName, token,
} from "../../../../../server/customer-auth";

const input = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({ action: z.literal("approve"), code: z.string().regex(/^[A-F0-9]{16}$/) }),
  z.strictObject({ action: z.literal("finish") }),
  z.strictObject({ action: z.literal("remove"), id: z.uuid() }),
  z.strictObject({ action: z.literal("everywhere") }),
]);

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!allowedOrigin(request.headers.get("origin")) || request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ status: "blocked" }, 403);
  }
  const session = request.cookies.get(sessionName)?.value;
  if (!enabled || !session) return reply({ status: "guest" }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  if (request.headers.get("x-device-scope") !== digest("devices:" + session)) return reply({ status: "expired" }, 409);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ status: "invalid" }, 400);
  const action = parsed.data;
  const next = token();
  const credential = request.cookies.get(deviceName)?.value;
  if (action.action === "finish" && !credential) return reply({ status: "guest" }, 401);
  try {
    const result = await operation({
      operation: "devices", token: digest(session),
      request: action.action === "approve" ? { action: "approve", pairing: digest(action.code) }
        : action.action === "finish" ? { action: "finish", session: digest(next), credential: digest(credential!) }
        : action,
    });
    const response = reply(result);
    if (result.status === "signedIn") {
      response.cookies.set(sessionName, next, { ...cookie, maxAge: 43200 });
      response.cookies.set(deviceName, credential!, { ...cookie, maxAge: 2592000 });
    }
    if (result.status === "guest") {
      for (const name of [sessionName, challengeName]) response.cookies.set(name, "", { ...cookie, maxAge: 0 });
    }
    return response;
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
