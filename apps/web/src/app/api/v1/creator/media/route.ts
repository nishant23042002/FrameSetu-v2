import "server-only";
import { NextRequest } from "next/server";
import { allowedOrigin, digest } from "../../../../../server/customer-auth";
import { creatorSessionName } from "../../../../../server/creator-auth";
import { operational, boundedBody } from "../../../../../server/operations";
import { businessImageLimit } from "@framesetu/operations-contracts";

export async function POST(request: NextRequest) {
  const session = request.cookies.get(creatorSessionName)?.value;
  if (!operational || !session || !allowedOrigin(request.headers.get("origin")) ||
    request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 404 });
  const mime = request.headers.get("content-type") ?? "";
  const kind = request.headers.get("x-asset-kind");
  if (!["image/png", "image/webp", "image/jpeg"].includes(mime) ||
    (kind !== "portfolio" && kind !== "evidence")) return new Response(null, { status: 415 });
  try {
    const { hostedDatabase, storeAsset } = await import("@framesetu/functions/providers");
    const bytes = await boundedBody(request, businessImageLimit);
    const id = await storeAsset(hostedDatabase("creator"), digest(session), bytes, mime, kind === "evidence");
    return Response.json({ id }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new Response(null, { status: 409 });
  }
}
