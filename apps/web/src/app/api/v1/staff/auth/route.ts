import { NextRequest, NextResponse } from "next/server";
import { staffAction } from "@framesetu/operations-contracts";
import { proofCookie, staffCookie, staffCookieOptions, staffOperation, staffRequest } from "../../../../../server/staff-auth";

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!staffRequest(request.headers)) return reply({ status: "unavailable" }, 404);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" }, 415);
  if (Number(request.headers.get("content-length")) > 32768) return reply({ status: "invalid" }, 413);
  const body = await request.text().catch(() => "");
  if (body.length > 32768) return reply({ status: "invalid" }, 413);
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return reply({ status: "invalid" }, 400);
  }
  const parsed = staffAction.safeParse(data);
  if (!parsed.success) return reply({ status: "invalid" }, 400);
  try {
    const result = await staffOperation(parsed.data, request.cookies.get(staffCookie)?.value, request.cookies.get(proofCookie)?.value);
    const response = reply(result.state, result.state.status === "invalid" ? 401 : 200);
    if (result.proof) response.cookies.set(proofCookie, result.proof, { ...staffCookieOptions, maxAge: 120 });
    else if (parsed.data.action === "finish") response.cookies.set(proofCookie, "", { ...staffCookieOptions, maxAge: 0 });
    if (result.credential) response.cookies.set(staffCookie, result.credential,
      { ...staffCookieOptions, maxAge: 28800 });
    else if (result.state.status === "guest" || result.state.status === "expired") {
      response.cookies.set(staffCookie, "", { ...staffCookieOptions, maxAge: 0 });
    }
    return response;
  } catch {
    return reply({ status: "unavailable" }, 503);
  }
}
