import { expect, it } from "vitest";
import { staffDestination, staffSignInPath } from "../../apps/web/src/app/(staff)/admin/destination";
import { publicPath } from "../../scripts/phone-preview";

it("restores only known staff destinations after login", () => {
  const review = "/admin/reviews/00000000-0000-4000-8000-000000000001/1";
  for (const path of [review, "/admin/staff", "/admin/reviews", "/admin/moderation", "/admin#security", "/admin#permissions"]) {
    expect(staffDestination(path)).toBe(path);
    expect(staffSignInPath(path)).toBe("/admin/sign-in?next=" + encodeURIComponent(path));
  }
  for (const path of [undefined, [review], "https://example.test", "//example.test", "/admin/sign-in",
    "/admin/../creator", "/admin/reviews?next=//example.test", review + "/edit", review + "%2f..", "/admin#other"]) {
    expect(staffDestination(path)).toBe("/admin");
  }
});

it("limits phone previews to public routes and static assets", () => {
  for (const path of ["/", "/creators?service=portrait", "/creators/jay-satve", "/_next/static/chunks/app.js", "/media/hero/a.webp"]) {
    expect(publicPath(path)).toBe(true);
  }
  for (const path of ["/admin", "/admin/sign-in", "/api/v1/staff/auth", "/account", "/creator", "/_next/server",
    "/_next/static/../../admin", "/media/%2e%2e/admin", "/creators%2f..%2fadmin", "/creators\\..\\admin", "//admin"]) {
    expect(publicPath(path)).toBe(false);
  }
});
