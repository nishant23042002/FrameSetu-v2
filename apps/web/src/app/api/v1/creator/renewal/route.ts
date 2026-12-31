import "server-only";
import { NextRequest } from "next/server";
import { z } from "zod";
import { allowedOrigin, digest } from "../../../../../server/customer-auth";
import { creatorSessionName } from "../../../../../server/creator-auth";
import { operational, boundedBody } from "../../../../../server/operations";

export async function POST(request: NextRequest) {
  const session = request.cookies.get(creatorSessionName)?.value;
  const headers = { "Cache-Control": "private, no-store" };
  if (!operational || !session || !allowedOrigin(request.headers.get("origin")) || request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 404, headers });
  }
  try {
    const data = z.strictObject({ offer: z.uuid(), confirmedPaise: z.int().positive() })
      .parse(JSON.parse((await boundedBody(request, 256)).toString()));
    const { hostedDatabase, createRenewal } = await import("@framesetu/functions/providers");
    const order = await createRenewal(hostedDatabase("operations"), digest(session), data.offer, data.confirmedPaise);
    return Response.json({ order, key: process.env.RAZORPAY_KEY_ID, amount: data.confirmedPaise, currency: "INR" }, { headers });
  } catch {
    return new Response(null, { status: 409, headers });
  }
}
