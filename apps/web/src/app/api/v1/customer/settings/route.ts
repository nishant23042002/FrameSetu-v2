import { NextRequest, NextResponse } from "next/server";
import { settingsRequest } from "@framesetu/operations-contracts";
import { allowedOrigin, digest, enabled, operation, sessionName } from "../../../../../server/customer-auth";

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
  const input = settingsRequest.safeParse(await request.json().catch(() => null));
  if (!input.success || input.data.action === "read") return reply({ status: "invalid" }, 400);
  if (input.data.scope !== digest("settings:" + session)) return reply({ status: "expired" }, 409);
  try {
    const result = await operation({ operation: "settings", token: digest(session), request: input.data });
    return result.settings ? reply(result.settings) : reply({ status: "guest" }, 401);
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
