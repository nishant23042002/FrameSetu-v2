import { expect, test } from "@playwright/test";
import { creators } from "../../apps/web/src/features/creators/creators";

test("showcase keeps portfolios browseable without opening enquiry forms", { tag: "@showcase" }, async ({ page }) => {
  await page.goto("/creators");
  const main = page.getByRole("main");
  await expect(main.getByRole("button", { name: /^Quick enquiry/ })).toHaveCount(0);
  await expect(main.locator(".creator-card-enquire")).toHaveCount(creators.length);
  await main.getByRole("link", { name: "View portfolio of Jay Satve" }).click();
  await expect(main).toContainText("Sample listing");
  await expect(main.getByRole("link", { name: "Enquire" })).toHaveCount(0);
  await page.goto("/enquire");
  await expect(main).toContainText("Enquiries open soon");
  await expect(main.locator("form")).toHaveCount(0);
});

test("showcase exposes no private account data or active authentication", { tag: "@showcase" }, async ({ request }) => {
  for (const path of ["/track/preview", "/admin", "/creator/application/status"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const role of ["customer", "creator"]) {
    const result = await request.post(`/api/v1/${role}/auth`, {
      headers: { origin: "http://localhost:3000" }, data: { action: "status" },
    });
    expect(result.status()).toBe(role === "customer" ? 403 : 503);
    expect(await result.json()).toEqual({ status: role === "customer" ? "blocked" : "unavailable" });
    expect(result.headers()["cache-control"]).toContain("no-store");
    expect(result.headers()["set-cookie"]).toBeUndefined();
  }
  expect((await request.post("/api/v1/customer/enquiries", { data: { action: "list" } })).status()).toBe(404);
  const response = await request.get("/account/saved");
  expect(await response.text()).not.toContain("My account settings");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
});
