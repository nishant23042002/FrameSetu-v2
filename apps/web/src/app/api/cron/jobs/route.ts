import "server-only";
import { authorized } from "../../../../server/operations";

export const maxDuration = 60;

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!authorized(request, process.env.CRON_SECRET)) return new Response(null, { status: 401, headers });
  try {
    const { hostedDatabase, runJobs, mailer } = await import("@framesetu/functions/providers");
    const delivered = await runJobs(hostedDatabase("operations"), process.env.EMAIL_JOB_SECRET!, mailer(process.env));
    return Response.json({ delivered }, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
