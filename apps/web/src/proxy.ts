import { NextRequest, NextResponse } from "next/server";
import { readEnvironment } from "./server/environment";

const configEnv = readEnvironment(process.env);
const staff = new URL(configEnv.staffOrigin);
const publicHost = new URL(configEnv.publicOrigin).host;
const deploymentHost = process.env.VERCEL_URL;
const previewHost = configEnv.environment === "staging" && configEnv.showcase &&
  process.env.VERCEL_ENV === "preview" && deploymentHost &&
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/.test(deploymentHost)
  ? deploymentHost : undefined;

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const host = request.headers.get("host");
  if (configEnv.environment !== "local" && host !== publicHost && host !== previewHost &&
    !(configEnv.operational && host === staff.host)) {
    return new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  const restricted = path === "/admin" || path.startsWith("/admin/") || path === "/api/v1/staff" || path.startsWith("/api/v1/staff/");
  if (host === staff.host) {
    if (!configEnv.operational && (configEnv.pilot || process.env.NODE_ENV !== "development" || configEnv.showcase)) return new NextResponse(null, { status: 404 });
    if (path === "/") return NextResponse.redirect(new URL("/admin/sign-in", staff));
    if (!restricted) return new NextResponse(null, { status: 404 });
    return NextResponse.next({ headers: { "Cache-Control": "private, no-store" } });
  }
  if (restricted && (configEnv.environment !== "local" || path !== "/api/v1/staff")) return new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|_next/webpack-hmr|media/|brand/|fonts/|favicon.ico|icon.png|apple-icon.png).*)"],
};
