import { expect, test } from "@playwright/test";

test("preview renders the animated logo and fits the viewport", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.getByRole("heading", { name: "Find your creative team." })).toBeVisible();
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "FRAMESETU home" }).getByRole("img", { name: "FRAMESETU" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("hero countdown pauses and advances to the previewed style", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const line = page.locator(".hero-countdown path");
  const stage = page.locator(".hero-stage");
  const preview = page.getByRole("button", { name: /^Up next/ });
  const style = page.locator(".hero-caption h2");
  await expect(line).toHaveCSS("animation-play-state", "running");
  await stage.focus();
  await expect(line).toHaveCSS("animation-play-state", "paused");
  const next = await preview.locator("b").innerText();
  // Seek the real animation close to its end without waiting through a full cycle.
  await line.evaluate((element) => {
    const progress = element.getAnimations()[0]!;
    progress.currentTime = Number(progress.effect!.getComputedTiming().duration) - 200;
  });
  await stage.evaluate((element) => element.blur());
  await expect(style).toHaveText(next);
  await expect(line).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(line).toBeHidden();
});

test("hero switches credited photos and returns focus after search", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Find your creative team." });
  const search = hero.getByRole("button", { name: "Search styles, services or towns" });
  await search.click();
  await expect(page.getByRole("dialog", { name: "Search FRAMESETU" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  const deck = hero.getByRole("group", { name: /Swipe left or right/ });
  const currentStyle = hero.getByRole("heading", { level: 2 });
  const first = await currentStyle.innerText();
  const preview = hero.getByRole("button", { name: /^Up next/ });
  await expect(preview.locator("img")).toBeInViewport();
  const nextStyle = await preview.locator("b").innerText();
  await deck.press("ArrowRight");
  await expect(currentStyle).toHaveText(nextStyle);
  await deck.press("ArrowLeft");
  await expect(currentStyle).toHaveText(first);
  if (isMobile) await preview.tap();
  else await preview.click();
  await expect(currentStyle).toHaveText(nextStyle);
  await deck.press("ArrowLeft");
  await expect(currentStyle).toHaveText(first);
  for (const label of ["Films", "Makeup", "Photography"]) {
    const picker = hero.getByRole("button", { name: label, exact: true });
    await picker.click();
    await expect(picker).toHaveAttribute("aria-pressed", "true");
    await expect(hero.getByRole("img")).toHaveCount(1);
    if (label === "Photography") {
      await expect(hero.locator(".hero-credit")).toHaveText(/^Photo by (Bharat Thakre|Jay Satve)$/);
    } else if (await hero.getByRole("heading", { name: "Wedding films" }).isVisible()) {
      // A licensed photograph, credited by name rather than linked to Pexels.
      await expect(hero.locator(".hero-credit")).toHaveText("Photo by Vivek Rathore");
    } else {
      await expect(hero.getByRole("link", { name: /Photo by/ })).toHaveAttribute("href", /^https:\/\/www\.pexels\.com\/photo\//);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("header: search, Discover panel, menu and theme switch work from the keyboard", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");

  const search = page.getByRole("button", { name: "Search", exact: true });
  await search.click();
  const palette = page.getByRole("dialog", { name: "Search FRAMESETU" });
  await expect(palette).toBeVisible();
  await palette.getByRole("combobox").fill("alib");
  await expect(palette.getByRole("option", { name: "Alibag", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
  await expect(search).toBeFocused();

  if (!isMobile) {
    const discover = page.getByRole("button", { name: "Discover" });
    await discover.focus();
    await page.keyboard.press("ArrowDown");
    await expect(discover).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("button", { name: "Wedding in Alibag", exact: true })).toBeFocused();
    const frames = page.locator("[data-mega] .hdr-frame");
    await expect(frames).toHaveCount(4);
    await frames.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(frames.filter({ hasText: "Styles" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(frames.last()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(discover).toHaveAttribute("aria-expanded", "false");
    await expect(discover).toBeFocused();
    await page.setViewportSize({ width: 900, height: 800 });
  }

  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await expect(page.locator("#hdr-sheet img")).toHaveCount(0);
  await menu.click();
  const close = page.getByRole("button", { name: "Close menu" });
  await expect(close).toHaveAttribute("aria-expanded", "true");
  const sheet = page.locator("#hdr-sheet");
  await expect(sheet.getByRole("button", { name: /Search/ })).toHaveCount(0);
  await expect(sheet.getByRole("navigation").getByRole("link").first()).toBeFocused();
  const photos = page.locator("#hdr-sheet .hdr-frame img");
  await expect(photos).toHaveCount(6);
  await expect.poll(() => photos.evaluateAll((images) =>
    images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0 && image.alt === ""),
  )).toBe(true);
  if (isMobile) {
    const bar = page.locator(".hdr-bar");
    const first = sheet.getByRole("navigation").getByRole("link").first();
    const photo = await first.locator("img").boundingBox();
    const title = await first.locator(".fr-t").boundingBox();
    expect(title!.y).toBeGreaterThanOrEqual(photo!.y + photo!.height);
    await expect(sheet.locator(".fr-top").first()).toBeHidden();
    const headerHeight = await bar.evaluate((element) => element.getBoundingClientRect().height);
    await expect.poll(() => first.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(headerHeight);
    const pageScroll = await page.evaluate(() => window.scrollY);
    await sheet.locator(".hdr-sheet-in").evaluate((element) => { element.scrollTop = 100; });
    await expect.poll(() => first.evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(headerHeight);
    await expect.poll(() => bar.evaluate((element) => getComputedStyle(element, "::before").opacity)).not.toBe("0");
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
  }
  await page.getByRole("banner").getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // Keep search reachable through the header on the narrowest phones.
  await page.setViewportSize({ width: 320, height: 568 });
  await search.click();
  await expect(palette).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("Inspiration brings work into focus and returns focus after viewing a photo", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Inspiration" }).click();
  await expect(page).toHaveURL(/#feed$/);
  const feed = page.getByRole("region", { name: "Inspiration by style" });
  const inFocus = feed.locator('.inspiration-card[data-pos="0"]');
  await expect(feed.getByRole("button", { name: "Editorial", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(inFocus).toHaveAccessibleName("Open Bridal portrait by Jay Satve");

  // The dial jumps to a style, and the arrow keys step through the frames.
  await feed.getByRole("button", { name: "Traditional", exact: true }).click();
  await expect(inFocus).toHaveAccessibleName("Open By lamplight by Bharat Thakre");
  const rack = feed.getByRole("group", { name: /left and right arrow keys/ });
  await rack.press("ArrowLeft");
  await expect(inFocus).toHaveAccessibleName("Open Wedding details by Bharat Thakre");

  // Dragging the frame in focus sideways moves on, without opening it.
  const viewer = page.getByRole("dialog", { name: "Photography preview" });
  await inFocus.scrollIntoViewIfNeeded();
  const box = (await inFocus.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 5 });
  await page.mouse.up();
  await expect(inFocus).toHaveAccessibleName("Open By lamplight by Bharat Thakre");
  await expect(viewer).toBeHidden();

  await inFocus.click();
  await expect(viewer).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("Evening portrait");
  await page.keyboard.press("Escape");
  // Focus returns to the photograph the viewer ended on, which the rack now holds in focus.
  await expect(inFocus).toHaveAccessibleName("Open Evening portrait by Bharat Thakre");
  await expect(inFocus).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("creator portfolios open the chosen photo and keep navigation within the creator’s work", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#creators");
  const section = page.getByRole("region", { name: "Creators to know" });
  const photo = section.getByRole("button", { name: /flower garland.*Bharat Thakre/ });
  await photo.click();
  const viewer = page.getByRole("dialog", { name: /Bharat Thakre/ });
  await expect(viewer).toContainText("Photo 2 of 3");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("Photo 3 of 3");
  await page.keyboard.press("Escape");
  await expect(photo).toBeFocused();
  await section.getByRole("button", { name: /View Jay Satve/ }).click();
  const jay = page.getByRole("dialog", { name: /Jay Satve/ });
  await expect(jay).toContainText("Photo 1 of 3");
  await jay.getByRole("button", { name: "Previous photo" }).click();
  await expect(jay).toContainText("Photo 3 of 3");
  await jay.getByRole("button", { name: "Close portfolio" }).click();
  await expect(jay).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Locations previews a town and service without sending a request", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Locations" }).click();
  await expect(page).toHaveURL(/#locations$/);
  const area = page.getByRole("region", { name: "Raigad first." });
  const review = area.getByRole("button", { name: "Preview request" });
  const service = area.getByRole("combobox", { name: "Service" });
  const preview = page.getByRole("dialog", { name: "Area request" });
  await area.getByRole("radio", { name: "Alibag" }).check();
  await service.selectOption({ label: "Wedding Photography" });
  await review.click();
  await expect(preview).toContainText("Alibag, Raigad");
  await expect(preview).toContainText("Wedding Photography");
  await page.keyboard.press("Escape");
  await expect(review).toBeFocused();
  await area.getByRole("radio", { name: "Another town" }).check();
  const town = area.getByRole("textbox", { name: "Town", exact: true });
  await town.fill("Karjat");
  await review.click();
  await expect(preview).toBeHidden();
  await area.getByRole("textbox", { name: "District" }).fill("Raigad");
  await review.click();
  await expect(preview).toContainText("Karjat, Raigad");
  await preview.getByRole("button", { name: "Edit request" }).click();
  await expect(town).toHaveValue("Karjat");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("footer: preview notice and Instagram link", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  // The floating button: one on the page, on screen from the top, opened out at the end without covering a control.
  const instagram = page.getByRole("link", { name: "on Instagram" });
  await expect(instagram).toBeInViewport();
  await expect(instagram).toHaveAttribute("href", "https://www.instagram.com/framesetu.in/");
  await expect(instagram).toHaveAttribute("target", "_blank");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(instagram).toHaveAttribute("data-open", "true");
  await expect(instagram).toBeInViewport();
  const covered = await instagram.evaluate((float) => {
    const boxes = [float, ...float.querySelectorAll(".insta-float-label")].map((node) => node.getBoundingClientRect());
    return [...document.querySelectorAll("footer a, footer button, footer small")]
      .filter((node) => node.checkVisibility({ visibilityProperty: true }))
      .filter((node) => {
        const r = node.getBoundingClientRect();
        return boxes.some((b) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
      })
      .map((node) => node.textContent);
  });
  expect(covered).toEqual([]);
  await expect(footer.getByRole("button", { name: /theme/i })).toHaveCount(0);
  await expect(footer.getByRole("link", { name: "Back to top" })).toHaveCount(0);
  const saved = footer.getByRole("link", { name: "Saved creators" });
  if (isMobile) {
    await expect(footer.getByRole("button", { name: "Explore" })).toHaveAttribute("aria-expanded", "true");
    await expect(footer.getByRole("link", { name: "Categories" })).toBeVisible();
    await expect(saved).toBeHidden();
    await footer.getByRole("button", { name: "For customers" }).tap();
    await expect(saved).toBeVisible();
  }
  await saved.click();
  await expect(page.getByRole("dialog", { name: "Saved creators" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(saved).toBeFocused();
  if (isMobile) {
    await footer.getByRole("button", { name: "Support and policies" }).tap();
    await expect(saved).toBeVisible();
    await footer.getByRole("button", { name: "For customers" }).tap();
    await expect(saved).toBeHidden();
  }
  const support = footer.getByRole("group", { name: "Support and policies" });
  for (const label of ["Help & support", "Report a problem", "Privacy policy", "Terms of use"]) {
    const action = support.getByRole("button", { name: label });
    await action.focus();
    await page.keyboard.press("Enter");
    const notice = page.getByRole("dialog", { name: label });
    await expect(notice).toBeVisible();
    await notice.getByRole("button", { name: "Close" }).click();
    await expect(action).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("private pages fail closed and unimplemented endpoints reject requests", async ({ request }) => {
  for (const path of ["/account/enquiries", "/creator/leads", "/admin/reviews", "/track/example"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  for (const path of ["/api/v1/staff", "/api/v1/creator", "/api/v1/customer", "/api/v1/guest", "/api/webhooks/razorpay", "/api/webhooks/msg91"]) {
    const response = await request.post(path, { data: { example: true } });
    expect(response.status()).toBe(501);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect((await response.json()).error.code).toBe("NOT_IMPLEMENTED");
  }
});
