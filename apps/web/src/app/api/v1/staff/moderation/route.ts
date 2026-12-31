import { NextRequest, NextResponse } from "next/server";
import { moderationRequest } from "@framesetu/operations-contracts";
import { staffCookie, staffOperation, staffRequest } from "../../../../../server/staff-auth";

function reply(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!staffRequest(request.headers)) return reply({ status: "unavailable" }, 404);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  if (Number(request.headers.get("content-length")) > 4096) return reply({ status: "invalid" }, 413);
  const parsed = moderationRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ status: "invalid" }, 400);
  try {
    const { state } = await staffOperation(parsed.data, request.cookies.get(staffCookie)?.value);
    if (state.status === "invalid") return reply(state, 403);
    if (state.status === "conflict") return reply(state, 409);
    if (state.status !== "moderation") return reply({ status: "expired" }, 401);
    return reply(state, 200);
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
