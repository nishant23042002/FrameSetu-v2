import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const deployment = "framesetu-preview-123.vercel.app";
const publicHost = "www.framesetu.in";
const staffHost = "staff.framesetu.in";

async function showcasePreview(url: string | undefined, production = false) {
  vi.stubEnv("FRAMESETU_E2E", undefined);
  vi.stubEnv("FRAMESETU_ENV", production ? "production" : "staging");
  vi.stubEnv("VERCEL_ENV", production ? "production" : "preview");
  vi.stubEnv("VERCEL_URL", url);
  vi.stubEnv("FRAMESETU_PUBLIC_ORIGIN", `https://${publicHost}`);
  vi.stubEnv("FRAMESETU_STAFF_ORIGIN", `https://${staffHost}`);
  vi.stubEnv("FRAMESETU_SHOWCASE", "1");
  const { proxy } = await import("./proxy");
  return (host: string, path = "/") => proxy(new NextRequest(`https://${host}${path}`, {
    headers: { host, "x-forwarded-host": deployment },
  })).status;
}

describe("showcase host isolation", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("accepts the configured site and the exact preview deployment only", async () => {
    const status = await showcasePreview(deployment);
    expect(status(publicHost)).toBe(200);
    expect(status(deployment, "/creators")).toBe(200);
    expect(status("other.vercel.app")).toBe(404);
    expect(status(staffHost)).toBe(404);
    expect(status(deployment, "/admin")).toBe(404);
    expect(status(deployment, "/api/v1/staff/auth")).toBe(404);
  });

  it.each([undefined, "other.example.org", "https://framesetu-preview-123.vercel.app"])(
    "rejects unconfigured or invalid preview hosts (%s)", async (url) => {
      const status = await showcasePreview(url);
      expect(status(url === "other.example.org" ? url : deployment)).toBe(404);
    },
  );

  it("keeps production on the canonical host even when Vercel supplies a deployment URL", async () => {
    const status = await showcasePreview(deployment, true);
    expect(status(publicHost)).toBe(200);
    expect(status(deployment)).toBe(404);
  });
});
