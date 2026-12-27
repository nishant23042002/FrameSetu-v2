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
  await expect(palette.getByRole("option", { name: "Creators", exact: true })).toBeVisible();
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
    await expect(page.locator("[data-mega]").getByRole("link", { name: "Creators", exact: true })).toHaveAttribute("href", "/creators");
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
  await expect(sheet.getByRole("link", { name: "Creators", exact: true })).toHaveAttribute("href", "/creators");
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

test("the creator lens changes service and creator, opens the portfolio and previews a quote", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#creators");
  const section = page.getByRole("region", { name: "Meet your creators" });
  const price = section.getByRole("status");
  const photo = section.locator(".lens-glass").getByRole("img");
  await expect(price).toContainText("Bharat Thakre, Wedding Photography, ₹25,000–₹60,000 per event, estimated");

  await section.getByRole("button", { name: "Pre-wedding Photography" }).click();
  await expect(price).toContainText("₹8,000–₹18,000");
  await expect(photo).toHaveAccessibleName(/twirling.*Bharat Thakre/);

  const open = section.getByRole("button", { name: "View portfolio" });
  await open.click();
  const viewer = page.getByRole("dialog", { name: "Bharat Thakre’s portfolio" });
  await expect(viewer).toContainText("Photo 2 of 6");
  await page.keyboard.press("ArrowLeft");
  await viewer.getByRole("button", { name: "Previous photo" }).click();
  await expect(viewer).toContainText("Photo 6 of 6");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();

  await section.getByRole("button", { name: "Jay Satve", exact: true }).click();
  await expect(section.getByRole("heading", { name: "Jay Satve" })).toBeVisible();
  await expect(section.getByText("2 of 6")).toBeVisible();
  await expect(section.locator(".lens-price")).toHaveText("Estimated price, per session₹5,000–₹14,000");
  await expect(price).toContainText("₹5,000–₹14,000");
  await expect(photo).toHaveAccessibleName(/by Jay Satve/);

  const ask = section.getByRole("button", { name: "Get a quote" });
  await ask.click();
  const quote = page.getByRole("dialog", { name: "Ask for a quote" });
  await expect(quote).toContainText("Jay Satve, Panvel");
  await expect(quote).toContainText("Portrait Photography");
  await expect(quote).toContainText("nothing has been sent");
  await quote.getByRole("button", { name: "Back to creators" }).click();
  await expect(ask).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("legacy Discover links redirect to creators with search and filters intact", async ({ page }) => {
  await page.goto("/discover?q=Wedding+Photography&town=Alibag&max=22000&sort=price");
  const url = new URL(page.url());
  expect(url.pathname).toBe("/creators");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    q: "Wedding Photography", town: "Alibag", max: "22000", sort: "price",
  });
  await expect(page.locator(".creator-card h2")).toHaveText(["Tamarind Lane Studio", "Blue Jetty Pictures"]);
});

test("homepage search opens creators with shareable filters and a device shortlist", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Search styles, services or towns" }).click();
  const search = page.getByRole("combobox");
  await search.fill("Bridal Makeup in Alibag");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/creators\?q=/);
  const main = page.getByRole("main");
  const names = main.locator(".creator-card h2");
  await expect(names).toHaveText(["Vermilion Room", "Kesar & Kohl"]);
  const save = main.getByRole("button", { name: "Save Kesar & Kohl" });
  await save.click();
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await main.getByRole("button", { name: "Saved (1)" }).click();
  await expect(names).toHaveText(["Kesar & Kohl"]);
  await save.click();
  await expect(main.getByText("No saved creators yet")).toBeVisible();
  await main.getByRole("button", { name: "Browse all creators" }).click();
  await expect(names).toHaveCount(2);
  if (isMobile) await main.getByRole("button", { name: /^Filter/ }).click();
  await main.getByRole("button", { name: "Up to ₹10,000", exact: true }).click();
  if (isMobile) await page.getByRole("button", { name: "Show 0 creators" }).click();
  await expect(main.getByText("No matches in Alibag")).toBeVisible();
  await expect(page).toHaveURL(/town=Alibag/);
  await main.getByRole("button", { name: "Roha (1)", exact: true }).click();
  await expect(names).toHaveText(["Window Light Beauty"]);
  await page.reload();
  await expect(names).toHaveText(["Window Light Beauty"]);
  await main.getByRole("button", { name: "Clear all" }).click();
  await expect(names).toHaveCount(10);
});

test("all creators: choices filter the gallery, and every card leads to that creator's portfolio", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#creators");
  await page.getByRole("region", { name: "Meet your creators" }).getByRole("link", { name: "See all 10" }).click();
  await expect(page).toHaveURL(/\/creators$/);
  const main = page.getByRole("main");
  const status = main.getByRole("status");
  const names = main.locator(".creator-card h2");
  await expect(status).toHaveText("10 creators in Raigad and nearby");
  await expect(names.first()).toHaveText("Bharat Thakre");
  const cut = await main.locator(".creator-card h2, .creator-card-price strong").evaluateAll((all) =>
    all.filter((text) => text.scrollWidth > text.clientWidth).map((text) => text.textContent));
  expect(cut).toEqual([]);

  // Wide screens choose from the bar, phones from the sheet.
  const sheet = page.getByRole("dialog", { name: "Filter creators" });
  async function choose(menu: "Where" | "Service" | "Sort by", option: RegExp) {
    if (isMobile) {
      await main.getByRole("button", { name: /^Filter/ }).click();
      await sheet.getByRole("button", { name: option }).click();
      await sheet.getByRole("button", { name: /^Show \d/ }).click();
    } else {
      await main.getByRole("button", { name: new RegExp(`^${menu}`) }).click();
      await main.locator(".directory-panel").getByRole("button", { name: option }).click();
    }
  }

  // Travelling creators count for a town, and the ones who live there come first.
  await choose("Where", /^Alibag/);
  await choose("Service", /^Wedding Photography/);
  await expect(status).toHaveText(isMobile ? "3 creators serving Alibag" : "3 creators can come to Alibag, those based there first");
  await expect(names).toHaveText(["Tamarind Lane Studio", "Bharat Thakre", "Blue Jetty Pictures"]);
  await choose("Sort by", /^Lowest price/);
  await expect(names).toHaveText(["Tamarind Lane Studio", "Blue Jetty Pictures", "Bharat Thakre"]);
  await page.reload();
  await expect(names).toHaveCount(3);

  const jetty = main.getByRole("listitem").filter({ hasText: "Blue Jetty Pictures" });
  await expect(jetty).toContainText("₹22,000–₹50,000per event, estimated");
  await jetty.getByRole("button", { name: "Show the event photo" }).click();
  await expect(jetty.getByRole("img")).toHaveAccessibleName(/confetti/);

  await jetty.getByRole("link", { name: "View portfolio of Blue Jetty Pictures" }).click();
  await expect(page.getByRole("heading", { name: "Blue Jetty Pictures" })).toBeVisible();
  await expect(page.getByText("Sample · Stock photos")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wedding 1", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(names).toHaveCount(3);

  // Choices that match no one offer a way out.
  await page.goto("/creators?craft=Makeup+artist&town=Karjat");
  await expect(status).toHaveText("0 creators");
  await main.getByRole("button", { name: "Without Karjat (3)" }).click();
  await expect(status).toHaveText("3 creators in Raigad and nearby");
  await main.getByRole("button", { name: "Photography", exact: true }).click();
  await expect(status).toHaveText("5 creators in Raigad and nearby");
  await main.getByRole("button", { name: "Everyone" }).click();
  await expect(status).toHaveText("10 creators in Raigad and nearby");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("creator profiles keep search context and connect photos, services and quotes", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/creators?town=Alibag&style=Candid");
  await page.getByRole("link", { name: "View portfolio of Bharat Thakre" }).click();
  const profile = page.getByRole("main");
  await expect(profile.getByRole("heading", { name: "Bharat Thakre" })).toBeVisible();
  await expect(profile.getByRole("combobox", { name: "Filter by style" })).toHaveValue("Candid");
  await expect(profile.locator(".portfolio-image")).toHaveCount(2);
  await profile.getByRole("button", { name: "Wedding 4" }).click();
  await expect(profile.locator(".portfolio-image")).toHaveCount(4);
  const photo = profile.getByRole("button", { name: /^Open photo 3,/ });
  await photo.click();
  const viewer = page.getByRole("dialog", { name: "Bharat Thakre’s portfolio" });
  await expect(viewer).toContainText("Photo 3 of 4");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("Photo 4 of 4");
  await page.keyboard.press("Escape");
  await expect(photo).toBeFocused();
  await profile.getByRole("button", { name: "Portrait 2" }).click();
  await expect(profile.locator(".portfolio-image")).toHaveCount(2);
  await profile.getByRole("button", { name: "Enquire" }).click();
  const quote = page.getByRole("dialog", { name: "Ask for a quote" });
  await expect(quote.getByRole("combobox")).toHaveValue("Portrait Photography");
  await expect(quote).toContainText("Portrait Photography");
  await expect(quote).toContainText("₹3,500–₹9,000 per session");
  await quote.getByRole("button", { name: "Back to profile" }).click();
  await profile.getByRole("button", { name: "Save Bharat Thakre" }).click();
  await page.reload();
  await expect(profile.getByRole("button", { name: "Save Bharat Thakre" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await profile.getByRole("link", { name: "Back to results" }).click();
  await expect(page).toHaveURL(/\/creators\?town=Alibag&style=Candid$/);
  await expect(page.locator(".creator-card")).toHaveCount(2);
});

test("the creator lens closes over the old photo, turns by its ring and swipes to the next creator", async ({ page, isMobile }) => {
  await page.goto("/#creators");
  const section = page.getByRole("region", { name: "Meet your creators" });
  const price = section.getByRole("status");
  const photo = section.locator(".lens-glass").getByRole("img");
  const lens = section.locator(".lens");
  await lens.scrollIntoViewIfNeeded();
  await expect(photo).toHaveAccessibleName(/green sari/);

  await expect(lens.getByText("Turn the ring to change the photo")).toBeVisible();
  const box = (await lens.boundingBox())!;
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const onRing = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return [middle.x + box.width * 0.42 * Math.sin(angle), middle.y - box.width * 0.42 * Math.cos(angle)] as const;
  };
  await page.mouse.move(...onRing(20));
  await page.mouse.down();
  await page.mouse.move(...onRing(-15), { steps: 8 });
  await page.mouse.up();
  await expect(price).toContainText("Pre-wedding Photography");
  await expect(photo).toHaveAccessibleName(/twirling/);

  const tapRing = async (degrees: number) => {
    const [x, y] = onRing(degrees);
    if (isMobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  };
  await tapRing(40);
  await expect(price).toContainText("Portrait Photography");
  await tapRing(-26);
  await expect(price).toContainText("Pre-wedding Photography");
  await tapRing(0);
  await expect(price).toContainText("Portrait Photography");
  await expect(photo).toHaveAccessibleName(/dark green sari/);
  // A tap on the photograph is not a swipe.
  await page.mouse.click(middle.x, middle.y);
  await expect(price).toContainText("Portrait Photography");
  await expect(lens.getByText("Swipe the photo for the next creator")).toBeVisible();

  await page.mouse.move(middle.x + 60, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x - 60, middle.y + 4, { steps: 6 });
  await page.mouse.up();
  await expect(price).toContainText("Jay Satve, Portrait Photography, ₹5,000–₹14,000");
  await expect(photo).toHaveAccessibleName(/by Jay Satve/);
  await expect(lens.getByText("Swipe the photo for the next creator")).toHaveCount(0);
});

test("a finger along the lens ring turns it without moving the page, and across it scrolls", async ({ page, isMobile }) => {
  test.skip(!isMobile, "needs a touch screen");
  await page.goto("/#creators");
  const section = page.getByRole("region", { name: "Meet your creators" });
  const lens = section.locator(".lens");
  await page.evaluate(() => scrollTo({ top: document.querySelector(".lens")!.getBoundingClientRect().top + scrollY - 160, behavior: "instant" }));
  const box = (await lens.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const onRing = (degrees: number, extra = 0) => {
    const angle = (degrees * Math.PI) / 180;
    return {
      x: box.x + box.width / 2 + box.width * 0.42 * Math.sin(angle),
      y: box.y + box.height / 2 - box.width * 0.42 * Math.cos(angle) + extra,
    };
  };
  async function drag(points: { x: number; y: number }[]) {
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [points[0]!] });
    for (const point of points.slice(1)) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  const steps = Array.from({ length: 12 }, (_, index) => index);
  const before = await page.evaluate(() => scrollY);

  // Down the right-hand side, where turning the ring is the same movement as scrolling.
  await drag(steps.map((index) => onRing(40 + index * 3)));
  await expect(section.getByRole("status")).toContainText("Portrait Photography");
  expect(await page.evaluate(() => scrollY)).toBe(before);

  await drag(steps.map((index) => onRing(0, index * 12)));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
  await expect(section.getByRole("status")).toContainText("Portrait Photography");
});

test("Locations shows who can come to a town, and what one service costs", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Locations" }).click();
  await expect(page).toHaveURL(/#locations$/);
  const area = page.getByRole("region", { name: "Raigad first." });
  const service = area.getByRole("button", { name: /^Service/ });
  const answer = area.getByRole("status");
  await area.getByRole("radio", { name: "Alibag" }).check();
  await expect(answer).toContainText("can come to Alibag");
  await expect(answer).toContainText("Choose a service to see prices.");
  await service.click();
  await page.keyboard.press("Escape");
  await expect(service).toHaveAttribute("aria-expanded", "false");
  await expect(service).toBeFocused();
  await service.click();
  await area.getByRole("button", { name: /^Wedding Photography/ }).click();
  await expect(service).toBeFocused();
  await expect(answer).toContainText(/₹[\d,]+–₹[\d,]+ per event, estimated/);
  // A town nobody brings this to says so, and offers the way out.
  await area.getByRole("radio", { name: "Mumbai" }).check();
  await expect(answer).toContainText("No one brings this to Mumbai yet.");
  await area.getByRole("button", { name: "Show all services" }).click();
  await expect(answer).toContainText("can come to Mumbai");
  await area.getByRole("radio", { name: "Alibag" }).check();
  await service.click();
  await area.getByRole("button", { name: /^Wedding Photography/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await area.getByRole("link", { name: /^See \d+ creators?$/ }).click();
  await expect(page).toHaveURL(/\/creators\?town=Alibag&service=Wedding\+Photography$/);
});

test("Locations previews an unlisted town without sending a request", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#locations");
  const area = page.getByRole("region", { name: "Raigad first." });
  const preview = page.getByRole("dialog", { name: "Area request" });
  const review = area.getByRole("button", { name: "Preview request" });
  await area.getByRole("radio", { name: "Town not listed?" }).check();
  const town = area.getByRole("textbox", { name: "Town", exact: true });
  await town.fill("Mahad");
  await review.click();
  await expect(preview).toBeHidden();
  await area.getByRole("textbox", { name: "District" }).fill("Raigad");
  await review.click();
  await expect(preview).toContainText("Mahad, Raigad");
  await expect(preview).toContainText("Not sure yet");
  await preview.getByRole("button", { name: "Edit request" }).click();
  await expect(town).toHaveValue("Mahad");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Trust links open the enquiry guide and visitors can explore verification", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const footer = page.getByRole("navigation", { name: "Footer" });
  if (isMobile) await footer.getByRole("button", { name: "FrameSetu", exact: true }).tap();
  await footer.getByRole("link", { name: "Trust", exact: true }).click();
  await expect(page).toHaveURL(/#trust$/);
  const guide = page.getByRole("region", { name: "Before you enquire" });
  await expect(guide.getByText("No account needed")).toBeInViewport();
  await expect(guide.locator("details[open]")).toHaveCount(1);
  for (const title of ["Prices are estimates", "Reviews follow real work", "What Verified means"]) {
    const summary = guide.getByText(title, { exact: true });
    if (isMobile) await summary.tap();
    else await summary.press("Enter");
    await expect(guide.locator("details[open] > summary")).toHaveText(title);
  }
  await guide.getByText("How verification works", { exact: true }).click();
  await expect(guide.getByText(/two independent approvals/)).toBeVisible();
  await expect(guide.getByText(/doesn’t guarantee/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
});

test("creator invitation shows the offer and opens a preview without registering", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#join");
  const invitation = page.getByRole("region", { name: /Your work deserves/ });
  await expect(invitation.getByText(/One free month/)).toContainText("₹999/month");
  await expect(invitation.getByText(/automatic debits/)).toBeVisible();
  const join = invitation.getByRole("button", { name: "Join as a Creator" });
  await join.scrollIntoViewIfNeeded();
  if (isMobile) await join.tap();
  else await join.press("Enter");
  const preview = page.getByRole("dialog", { name: "Join as a Creator" });
  await expect(preview.getByText(/Applications are still in preview/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await expect(join).toBeFocused();
  await join.click();
  await preview.getByRole("link", { name: "Explore creator profiles" }).click();
  await expect(page).toHaveURL(/\/creators$/);
});

test("Our Story opens from navigation, search and footer and changes the vision photograph", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/");
  const header = page.getByRole("banner");
  if (isMobile) await header.getByRole("button", { name: "Menu", exact: true }).tap();
  await header.getByRole("link", { name: "Our Story", exact: true }).click();
  await expect(page).toHaveURL(/\/our-story$/);
  const story = page.getByRole("main");
  await expect(story.getByRole("heading", { name: "Our Story" })).toBeVisible();
  const founders = story.getByRole("region", { name: "The Founders" });
  await expect(founders.getByRole("article")).toHaveCount(3);
  await expect(founders.getByRole("article", { name: "Nishant Sapkal" })).toContainText("Co-Founder & CTO");
  await expect(founders.getByRole("article", { name: "Nishant Sapkal" }).locator("img")).toHaveCount(0);
  for (const name of ["Bharat Thakre", "Vijay More"]) {
    const founder = founders.getByRole("article", { name });
    await expect(founder.getByRole("heading", { name })).toBeVisible();
    await expect(founder.locator("p")).toBeVisible();
    await expect.poll(() => founder.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(story.getByRole("heading", { name: "Our Vision" })).toBeVisible();
  const gallery = story.getByRole("group", { name: "Our vision" });
  for (const [title, credit] of [["Connect", "Alexander Mass"], ["Create", "Bharat Thakre"], ["Discover", "Jay Satve"]]) {
    const button = gallery.getByRole("button", { name: new RegExp(`^${title}`) });
    if (isMobile) await button.tap();
    else await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(story.getByRole("link", { name: `Photo by ${credit}` })).toBeVisible();
  }
  await expect(story.getByRole("link", { name: "Discover creators" })).toHaveAttribute("href", "/creators");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/creators");
  await header.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("option", { name: "Our Story", exact: true }).click();
  await expect(page).toHaveURL(/\/our-story$/);
  await page.goto("/");
  const footer = page.getByRole("navigation", { name: "Footer" });
  if (isMobile) await footer.getByRole("button", { name: "FrameSetu", exact: true }).tap();
  await footer.getByRole("link", { name: "Our Story", exact: true }).click();
  await expect(page).toHaveURL(/\/our-story$/);
  await expect(story.getByRole("heading", { name: "Our Story" })).toBeVisible();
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
    await expect(footer.getByRole("link", { name: "All creators" })).toBeVisible();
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
  for (const path of ["/account/enquiries", "/creator/leads", "/admin/reviews", "/track/example", "/creators/nobody"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  for (const path of ["/api/v1/staff", "/api/v1/creator", "/api/v1/customer", "/api/v1/guest", "/api/webhooks/razorpay", "/api/webhooks/msg91"]) {
    const response = await request.post(path, { data: { example: true } });
    expect(response.status()).toBe(501);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect((await response.json()).error.code).toBe("NOT_IMPLEMENTED");
  }
});
