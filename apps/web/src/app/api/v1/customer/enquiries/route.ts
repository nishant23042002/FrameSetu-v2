import { NextRequest, NextResponse } from "next/server";
import { verifyBot } from "../../../../../server/turnstile";
import { pilotEnquiryRequest } from "@framesetu/operations-contracts";
import { creators } from "../../../../../features/creators/creators";
import { pilot } from "../../../../../showcase";
import { allowedOrigin, digest, enabled, operation, sessionName } from "../../../../../server/customer-auth";

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!pilot || !enabled) return reply({ status: "unavailable" }, 404);
  if (!allowedOrigin(request.headers.get("origin")) || request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ status: "blocked" }, 403);
  }
  const session = request.cookies.get(sessionName)?.value;
  if (!session) return reply({ status: "guest" }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  if (Number(request.headers.get("content-length")) > 4096) return reply({ status: "invalid" }, 413);
  const input = pilotEnquiryRequest.safeParse(await request.json().catch(() => null));
  if (!input.success) return reply({ status: "invalid" }, 400);
  const action = input.data;
  const scope = digest("pilot-enquiries:" + session);
  if (action.action !== "list" && action.scope !== scope) return reply({ status: "expired" }, 409);
  if (action.action === "save" && !action.recipients.every(({ profile, service }) =>
    creators.some(creator => creator.slug === profile && creator.services.some(item => item.name === service)))) {
    return reply({ status: "invalid" }, 400);
  }
  try {
    if (action.action === "save" && !await verifyBot(request, "enquiry")) return reply({ status: "blocked" }, 403);
    const result = await operation({ operation: "pilotEnquiries", token: digest(session), request: action });
    if (result.status === "limited") return reply({ status: "limited" }, 409);
    if (result.status !== "ok" || !result.enquiries) return reply({ status: "guest" }, 401);
    return reply({ enquiries: result.enquiries, scope });
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
