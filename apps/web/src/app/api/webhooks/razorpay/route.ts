import "server-only";
import { unavailable } from "../../../../server/unavailable";
import { boundedBody, operational } from "../../../../server/operations";

export async function POST(request: Request) {
  if (!operational) return unavailable();
  const headers = { "Cache-Control": "private, no-store" };
  const body = await boundedBody(request, 256 * 1024).catch(() => null);
  if (!body) return new Response(null, { status: 413, headers });
  const { hostedDatabase, validSignature, capture } = await import("@framesetu/functions/providers");
  if (!validSignature(body, request.headers.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET!)) {
    return new Response(null, { status: 401, headers });
  }
  try {
    await capture(hostedDatabase("operations"), request.headers.get("x-razorpay-event-id") ?? "", body, process.env.RAZORPAY_ACCOUNT_ID!);
    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
