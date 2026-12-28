import { NextRequest, NextResponse } from "next/server";
import { savedRequest } from "@framesetu/operations-contracts";
import { creators } from "../../../../../features/creators/creators";
import { allowedOrigin, digest, enabled, operation, sessionName } from "../../../../../server/customer-auth";

const available = new Set(creators.map(({ slug }) => slug));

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
  const input = savedRequest.safeParse(await request.json().catch(() => null));
  if (!input.success) return reply({ status: "invalid" }, 400);
  const action = input.data;
  const scope = digest("saved:" + session);
  if (action.action !== "list" && action.scope !== scope) return reply({ status: "expired" }, 409);
  if (action.action === "save" && action.profiles.some((slug) => !available.has(slug))) {
    return reply({ status: "unavailable" }, 400);
  }
  try {
    const result = await operation({ operation: "saved", token: digest(session), request: action });
    if (result.status !== "ok" || !result.saved) return reply({ status: "guest" }, 401);
    return reply({ saved: result.saved, scope });
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
