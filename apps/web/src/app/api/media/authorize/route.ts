import "server-only";
import { z } from "zod";
import { authorized, boundedBody } from "../../../../server/operations";

export async function POST(request: Request) {
  const deny = () => new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  if (!authorized(request, process.env.MEDIA_GATEWAY_SECRET)) return deny();
  try {
    const { id } = z.strictObject({ id: z.uuidv4() }).parse(JSON.parse((await boundedBody(request, 128)).toString()));
    const { hostedDatabase, mediaAllowed } = await import("@framesetu/functions/providers");
    if (!await mediaAllowed(hostedDatabase("operations"), id)) return deny();
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return deny();
  }
}
