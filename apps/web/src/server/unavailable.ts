import "server-only";
import { apiError } from "@framesetu/contracts";

export function unavailable() {
  return Response.json(apiError, {
    status: 501,
    headers: { "Cache-Control": "private, no-store" },
  });
}
