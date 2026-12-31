import { expect, test } from "@playwright/test";

test("staff idle warning preserves an edit and returns to the requested queue", async ({ page, isMobile }) => {
  test.skip(process.env.FRAMESETU_LOCAL_AUTH !== "1" || isMobile, "Run the isolated desktop staff test with pnpm test:auth");
  test.setTimeout(90000);
  const staff = "http://staff.localhost:3417";
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const first = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: {
    protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true,
  } });
  await page.goto(staff + "/admin/reviews");
  expect(await page.evaluate(() => window.isSecureContext)).toBe(true);
  await expect(page).toHaveURL(/\/admin\/sign-in\?next=%2Fadmin%2Freviews$/);
  await page.getByRole("button", { name: "Activate invitation" }).click();
  await page.locator("#staff-email").fill("staff@example.test");
  await page.locator("#staff-invite").fill(process.env.FRAMESETU_TEST_INVITATION!);
  await page.locator("#staff-label").fill("Test laptop");
  await page.getByRole("button", { name: "Create passkey" }).click();
  // The first passkey request compiles the auth route on a cold development server.
  await expect(page).toHaveURL(/\/admin\/reviews$/, { timeout: 20000 });
  await page.goto(staff + "/admin/staff");
  await expect(page.getByRole("heading", { name: "Staff & access" })).toBeVisible();
  await page.getByRole("button", { name: "Invite reviewer" }).click();
  await page.getByLabel("Full name").fill("New reviewer");
  const email = page.getByLabel("Staff email");
  await email.fill("reviewerframesetu@test");
  await page.getByRole("button", { name: "Confirm with passkey" }).click();
  await expect(email).toBeFocused();
  const error = page.getByRole("dialog", { name: "Invite reviewer" }).getByRole("alert");
  await expect(error).toContainText("reviewer@example.test");
  await email.fill("reviewer@example.test");
  await expect(error).toHaveCount(0);
  await page.getByRole("button", { name: "Confirm with passkey" }).click();
  await expect(page.getByRole("heading", { name: "Invitation created" })).toBeVisible();
  const invitation = await page.locator("dialog code").innerText();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("Invitation pending")).toBeVisible();
  const second = await page.context().browser()!.newContext();
  try {
    const reviewer = await second.newPage();
    const reviewerCdp = await second.newCDPSession(reviewer);
    await reviewerCdp.send("WebAuthn.enable");
    await reviewerCdp.send("WebAuthn.addVirtualAuthenticator", { options: {
      protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true,
    } });
    await reviewer.goto(staff + "/admin/sign-in");
    await reviewer.getByRole("button", { name: "Activate invitation" }).click();
    await reviewer.locator("#staff-email").fill("reviewer@example.test");
    await reviewer.locator("#staff-invite").fill(invitation);
    await reviewer.locator("#staff-label").fill("Reviewer laptop");
    await reviewer.getByRole("button", { name: "Create passkey" }).click();
    await expect(reviewer.getByText("Passkey verified")).toBeVisible();
    await reviewer.goto(staff + "/admin");
    const pending = reviewer.getByText("Awaiting owner assignment", { exact: true });
    await expect(pending).toHaveCount(2);
    await reviewer.getByRole("button", { name: "Permissions" }).click();
    await expect(pending).toHaveCount(2);
    await expect(reviewer.getByText(/Ask the platform owner/)).toBeVisible();
    await reviewer.setViewportSize({ width: 360, height: 800 });
    expect(await reviewer.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await reviewer.setViewportSize({ width: 1280, height: 800 });
    expect((await reviewer.goto(staff + "/admin/staff"))?.status()).toBe(404);
    await page.reload();
    await page.getByRole("button", { name: "Assign reviewer" }).click();
    await page.getByRole("button", { name: "Confirm with passkey" }).click();
    await expect(page.getByText("Reviewer · Assigned")).toBeVisible();
    await reviewer.goto(staff + "/admin");
    await expect(reviewer.getByRole("link", { name: "Open review queue" })).toBeVisible();
    await expect(reviewer.getByRole("link", { name: "Open moderation" })).toBeVisible();
    await expect(pending).toHaveCount(0);
    await reviewer.goto(staff + "/admin/reviews");
    await expect(reviewer.getByRole("heading", { name: "Review queue" })).toBeVisible();
    await page.getByRole("button", { name: "Request recovery" }).click();
    await page.getByRole("button", { name: "Confirm with passkey" }).click();
    await expect(page.getByText(/Awaiting two independent approvals/)).toBeVisible();
    await page.getByRole("button", { name: "Remove access" }).click();
    await page.getByRole("button", { name: "Confirm with passkey" }).click();
    await expect(page.getByText("New reviewer")).toHaveCount(0);
    await reviewer.reload();
    await expect(reviewer).toHaveURL(/\/admin\/sign-in/);
    await reviewer.getByRole("button", { name: "Sign in with passkey" }).click();
    await expect(reviewer.getByRole("alert")).toBeVisible();
  } finally {
    await second.close();
  }
  await page.goto(staff + "/admin#security");
  await page.getByRole("button", { name: "Add passkey" }).click();
  await page.getByLabel("Device name").fill("Second device");
  // Change physical devices after the existing key has confirmed the add action.
  cdp.once("WebAuthn.credentialAsserted", async () => {
    await cdp.send("WebAuthn.removeVirtualAuthenticator", first);
    await cdp.send("WebAuthn.addVirtualAuthenticator", { options: {
      protocol: "ctap2", transport: "usb", hasResidentKey: true, hasUserVerification: true, isUserVerified: true,
    } });
  });
  await page.getByRole("button", { name: "Confirm with passkey" }).click();
  await expect(page.getByText("Second device")).toBeVisible();
  await page.getByRole("listitem").filter({ hasText: "Test laptop" }).getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: "Confirm with passkey" }).click();
  await expect(page).toHaveURL(/\/admin\/sign-in$/);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Sign in with passkey" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Admin workspace" })).toBeVisible();
  await page.goto(staff + "/admin/moderation");
  await page.waitForLoadState("networkidle");
  const renewal = page.waitForResponse(response => response.url().endsWith("/staff/auth") && response.status() === 200, { timeout: 8000 });
  await page.getByRole("button", { name: "Record report" }).click();
  await renewal;
  const note = page.getByLabel("Report summary");
  await note.pressSequentially("unsaved edit");
  await page.clock.setFixedTime(new Date(Date.now() + 14.5 * 60000));
  const warning = page.getByRole("dialog", { name: "Your session is ending" });
  await expect(warning).toBeVisible();
  await page.clock.setFixedTime(new Date());
  await warning.getByRole("button", { name: "Stay signed in" }).click();
  await expect(warning).toBeHidden();
  await expect(note).toHaveValue("unsaved edit");
  expect(await page.evaluate(() => [localStorage, sessionStorage].some(store =>
    JSON.stringify(store).includes("unsaved edit")))).toBe(false);
  await page.clock.setFixedTime(new Date(Date.now() + 16 * 60000));
  await expect(note).toBeHidden();
  await expect(page).toHaveURL(/\/admin\/moderation$/);
});
