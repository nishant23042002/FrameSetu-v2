import { healthResponse } from "@framesetu/contracts";

export function GET() {
  return Response.json(healthResponse.parse({ status: "ok" }), {
    headers: { "Cache-Control": "no-store" },
  });
}
