import { expect, test } from "@playwright/test";
import { creators } from "../../apps/web/src/features/creators/creators";

const showcase = process.env.FRAMESETU_SHOWCASE === "1";

test("preview renders the animated logo and fits the viewport", { tag: "@shared" }, async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.getByRole("heading", { name: "Find your creative team." })).toBeVisible();
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "FRAMESETU home" }).getByRole("img", { name: "FRAMESETU" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("hero countdown pauses and advances to the previewed style", { tag: "@shared" }, async ({ page }) => {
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

test("hero switches credited photos and returns focus after search", { tag: "@shared" }, async ({ page, isMobile }) => {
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
  for (const label of ["Films", "Makeup", "Artists", "Photography"]) {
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
  // A local production build cannot sign anyone in and answers the session check with 403. That is not the header's doing.
  await page.route("**/api/v1/customer/auth", (route) => route.fulfill({ json: { status: "guest" } }));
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
  await expect(sheet.getByRole("link", { name: "Artists", exact: true })).toHaveAttribute("href", "/creators?q=Artists");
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

test("Inspiration brings work into focus and returns focus after viewing a photo", { tag: "@shared" }, async ({ page, isMobile }) => {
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

test("the creator lens changes service and creator, opens the portfolio and opens an enquiry", async ({ page, isMobile }) => {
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

  // The portfolio is the creator's own page, opened at the service chosen on the ring.
  await section.getByRole("link", { name: "View portfolio" }).click();
  await expect(page).toHaveURL(/\/creators\/bharat-thakre\?service=Pre-wedding/);
  await expect(page.getByRole("main").getByRole("button", { name: "Pre-wedding 3", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goBack();

  await section.getByRole("button", { name: "Jay Satve", exact: true }).click();
  await expect(section.getByRole("heading", { name: "Jay Satve" })).toBeVisible();
  await expect(section.getByText("2 of 6")).toBeVisible();
  await expect(section.locator(".lens-price")).toHaveText("Estimated price, per session₹5,000–₹14,000");
  await expect(price).toContainText("₹5,000–₹14,000");
  await expect(photo).toHaveAccessibleName(/by Jay Satve/);

  const ask = section.getByRole("link", { name: "Get a quote" });
  await ask.click();
  await expect(page).toHaveURL(/\/enquire\?/);
  const quote = page.getByRole("main");
  await expect(quote).toContainText("Jay Satve");
  await expect(quote.getByRole("radio", { name: /^Portrait Photography/ })).toBeChecked();
  await expect(quote).toContainText("Nothing will be sent");
  await page.goBack();
  await expect(ask).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("legacy Discover links redirect to creators with search and filters intact", { tag: "@shared" }, async ({ page }) => {
  await page.goto("/discover?q=Wedding+Photography&town=Alibag&max=22000&sort=price");
  const url = new URL(page.url());
  expect(url.pathname).toBe("/creators");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    q: "Wedding Photography", town: "Alibag", max: "22000", sort: "price",
  });
  await expect(page.locator(".creator-card h2")).toHaveText(["Tamarind Lane Studio", "Blue Jetty Pictures"]);
});

test("homepage search opens creators with shareable filters and a device shortlist", { tag: "@shared" }, async ({ page, isMobile }) => {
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
  await main.getByRole("link", { name: "Saved (1)" }).click();
  await expect(page).toHaveURL(/\/shortlist$/);
  await main.getByRole("button", { name: "Remove Kesar & Kohl" }).click();
  await expect(main.getByText("No saved creators yet")).toBeVisible();
  await page.goBack();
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
  await expect(names).toHaveCount(creators.length);
});

test("creator invitation and service filters fit the available space", { tag: "@shared" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/creators");
  const frames = page.getByRole("list", { name: "Who we’re looking for" }).getByRole("listitem");
  await expect(frames).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
  const sizes = isMobile ? [[320, 568], [448, 760], [600, 840]] as const : [[1180, 640], [1280, 400], [1820, 800]] as const;
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const clipped = await frames.evaluateAll((items) => items.filter((item) => {
      const box = item.getBoundingClientRect();
      const content = document.createRange();
      content.selectNodeContents(item);
      const bounds = content.getBoundingClientRect();
      return bounds.left < box.left + 3 || bounds.right > box.right - 3 || bounds.bottom > box.bottom;
    }).map((item) => item.textContent));
    expect(clipped, `Craft labels at ${width}px`).toEqual([]);

    const sheet = page.getByRole("dialog", { name: "Filter creators" });
    const panel = page.locator(".directory-panel");
    const filter = page.getByRole("button", { name: /^Filter/ });
    const compact = await filter.isVisible();
    await (compact ? filter : page.getByRole("button", { name: /^Service/ })).click();
    const menu = compact ? sheet : panel;
    await expect(menu.getByRole("button", { name: /^Rangoli Artists/ })).toBeVisible();
    expect(await menu.evaluate((element) => {
      const box = element.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight + 1 &&
        element.scrollWidth <= element.clientWidth && document.documentElement.scrollWidth <= innerWidth;
    }), `Service menu at ${width} × ${height}`).toBe(true);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  }
});

test("all creators: choices filter the gallery, and every card leads to that creator's portfolio", { tag: "@shared" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#creators");
  await page.getByRole("region", { name: "Meet your creators" }).getByRole("link", { name: `See all ${creators.length}` }).click();
  await expect(page).toHaveURL(/\/creators$/);
  const main = page.getByRole("main");
  const status = main.getByRole("status");
  const names = main.locator(".creator-card h2");
  await expect(status).toHaveText(`${creators.length} creators`);
  await expect(names).toHaveCount(creators.length);
  for (const creator of creators) {
    const link = main.getByRole("link", { name: `View portfolio of ${creator.name}`, exact: true });
    await expect(link).toHaveAttribute("href", `/creators/${creator.slug}`);
  }
  await expect(names.first()).toHaveText("Bharat Thakre");
  // The call for creators goes straight to the join page.
  await expect(main.getByRole("link", { name: "Join as a Creator" })).toHaveAttribute("href", "/creator/application");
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
  await expect(page.getByRole("heading", { name: "Blue Jetty Pictures", exact: true })).toBeVisible();
  await expect(page.getByText("Sample · Stock photos")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wedding 3", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(names).toHaveCount(3);

  // Choices that match no one offer a way out.
  await page.goto("/creators?craft=Makeup+artist&town=Karjat");
  await expect(status).toHaveText("0 creators");
  await main.getByRole("button", { name: "Without Karjat (3)" }).click();
  await expect(status).toHaveText("3 creators");
  await main.getByRole("button", { name: "Photography", exact: true }).click();
  await expect(status).toHaveText("5 creators");
  await main.getByRole("button", { name: "Everyone" }).click();
  await expect(status).toHaveText(`${creators.length} creators`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("creator profiles keep search context and connect photos, services and quotes", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/creators?town=Alibag&style=Candid");
  await page.getByRole("link", { name: "View portfolio of Bharat Thakre" }).click();
  const profile = page.getByRole("main");
  await expect(profile.getByRole("heading", { name: "Bharat Thakre", exact: true })).toBeVisible();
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
  // Enquire is at the top of the page and again in the row of section links once that has stuck.
  await profile.getByRole("link", { name: "Enquire" }).first().click();
  await expect(page).toHaveURL(/\/enquire\?/);
  const quote = page.getByRole("main");
  await expect(quote.getByRole("radio", { name: /^Portrait Photography/ })).toBeChecked();
  await expect(quote).toContainText("₹3,500–₹9,000 per session");
  await page.goBack();
  await profile.getByRole("button", { name: "Save Bharat Thakre" }).click();
  await page.reload();
  await expect(profile.getByRole("button", { name: "Save Bharat Thakre" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await profile.getByRole("link", { name: "Back to results" }).click();
  await expect(page).toHaveURL(/\/creators\?town=Alibag&style=Candid$/);
  await expect(page.locator(".creator-card")).toHaveCount(2);
});

test("creator portfolios open on their work, and leave out what a creator has not added", { tag: "@shared" }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/creators/bharat-thakre");
  const main = page.getByRole("main");

  // The cover is the contents: each photograph leads to the collection it comes from.
  await expect(main.locator(".cover-frame")).toHaveCount(3);
  await main.getByRole("button", { name: "See Wedding: 4 photos" }).click();
  await expect(main.getByRole("heading", { level: 2, name: "Wedding", exact: true })).toBeInViewport();
  await expect(main.locator(".chapter")).toHaveCount(3);
  await expect(main.getByRole("heading", { name: "Films", exact: true })).toHaveCount(0);
  await expect(main).not.toContainText("Sample text");

  await page.goto("/creators/monsoon-reel");
  await expect(main.getByRole("heading", { name: "Films", exact: true })).toBeVisible();
  await expect(main.getByText("Video not added yet")).toHaveCount(3);
  await expect(main.locator("iframe")).toHaveCount(0);
  await expect(main).toContainText("Sample · Stock photos");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a creator's profile can be shared to other apps, and the link carries a preview", { tag: "@shared" }, async ({ page, request }) => {
  await page.goto("/creators/monsoon-reel");
  const trigger = page.getByRole("main").getByRole("button", { name: "Share" });
  await trigger.click();

  const sheet = page.getByRole("dialog", { name: "Share this profile" });
  await expect(sheet).toContainText("Sample · Filmmaker in Panvel");
  const address = `${new URL(page.url()).origin}/creators/monsoon-reel`;
  const message = `Monsoon Reel, filmmaker in Panvel, on FrameSetu (sample profile)\n${address}`;
  await expect(sheet.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", `https://wa.me/?text=${encodeURIComponent(message)}`);
  for (const app of ["Facebook", "X", "Telegram", "Email"]) await expect(sheet.getByRole("link", { name: app })).toBeVisible();
  await expect(sheet.getByRole("textbox", { name: "Link to this profile" })).toHaveValue(address);
  expect(await sheet.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();

  const picture = await page.locator('meta[property="og:image"]').getAttribute("content");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content",
    showcase ? "Monsoon Reel · Sample listing" : "Monsoon Reel, filmmaker in Panvel");
  // The address names the public site; the file is asked of the server under test.
  const file = await request.get(new URL(picture!).pathname);
  expect(file.headers()["content-type"]).toBe("image/jpeg");
  expect((await file.body()).length).toBeLessThan(300_000);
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

test("a finger along the lens ring turns it without moving the page, and across it scrolls", { tag: "@shared" }, async ({ page, isMobile }) => {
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

test("Locations shows who can come to a town, and what one service costs", { tag: "@shared" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Locations" }).click();
  await expect(page).toHaveURL(/#locations$/);
  const area = page.getByRole("region", { name: "Near you." });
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
  const area = page.getByRole("region", { name: "Near you." });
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

test("Trust links open the guide and visitors can explore verification", { tag: "@shared" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const footer = page.getByRole("navigation", { name: "Footer" });
  if (isMobile) await footer.getByRole("button", { name: "FrameSetu", exact: true }).tap();
  await footer.getByRole("link", { name: "Trust", exact: true }).click();
  await expect(page).toHaveURL(/\/trust$/);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Trust & verification" })).toBeVisible();
  await main.getByRole("link", { name: "Before you pay" }).click();
  await expect(page).toHaveURL(/\/trust#booking$/);
  const firstCheck = main.getByRole("checkbox").first();
  await firstCheck.check();
  await expect(firstCheck).toBeChecked();
  await main.getByRole("link", { name: "Before you enquire" }).click();
  await expect(page).toHaveURL(/#trust$/);
  const guide = page.getByRole("region", { name: "Before you enquire" });
  await expect(guide.getByRole("tab", { name: "No account needed" })).toBeInViewport();
  await expect(guide.getByRole("tabpanel")).toContainText("up to three creators");
  const height = (await guide.boundingBox())?.height;
  for (const [title, answer] of [
    ["Prices are estimates", "not a quote"],
    ["Reviews follow real work", "once per booking"],
    ["What Verified means", "not a promise"],
  ] as const) {
    const tab = guide.getByRole("tab", { name: title });
    if (isMobile) await tab.tap();
    else await tab.press("Enter");
    await expect(tab).toHaveAttribute("aria-selected", "true");
    // One answer at a time, in the same space, so the page never moves.
    await expect(guide.getByRole("tabpanel")).toContainText(answer);
    expect((await guide.boundingBox())?.height).toBe(height);
  }
  await guide.getByText("How verification works", { exact: true }).click();
  await expect(guide.getByText(/two independent approvals/)).toBeVisible();
  await expect(guide.getByText(/doesn’t guarantee/)).toBeVisible();
  await guide.getByRole("link", { name: "Read the trust guide" }).click();
  await expect(page).toHaveURL(/\/trust$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  );
});

test("creator invitation shows the offer and leads to the join page without registering", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#join");
  const invitation = page.getByRole("region", { name: /Your work deserves/ });
  await expect(invitation.getByText(/One free month/)).toContainText("₹999/month");
  await expect(invitation.getByText(/automatic debits/)).toBeVisible();
  const join = invitation.getByRole("link", { name: "Join as a Creator" });
  await join.scrollIntoViewIfNeeded();
  if (isMobile) await join.tap();
  else await join.press("Enter");
  await expect(page).toHaveURL(/\/creator\/application$/);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: "Join as a Creator" })).toBeVisible();
  await expect(main).toContainText("Applications opening soon");
  await expect(main).toContainText("₹999/month");
  // The craft names share one switch, and none may be wider than its own tab.
  const spilling = await main.getByRole("group", { name: "Choose a craft" }).getByRole("button").evaluateAll((buttons) =>
    buttons.filter((button) => {
      const content = document.createRange();
      content.selectNodeContents(button);
      return content.getBoundingClientRect().width > button.getBoundingClientRect().width;
    }).map((button) => button.textContent));
  expect(spilling).toEqual([]);
  for (const [craft, count] of [["Photography", 14], ["Films", 7], ["Makeup", 9]] as const) {
    await main.getByRole("button", { name: craft, exact: true }).click();
    const services = main.getByRole("button", { name: `View ${count} ${craft.toLowerCase()} services` });
    await services.click();
    await expect(main.getByRole("dialog").getByRole("listitem")).toHaveCount(count);
    await page.keyboard.press("Escape");
    await expect(services).toBeFocused();
  }
  // Nothing is collected until applications open.
  await expect(main.locator("input, textarea, select, form")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await main.getByRole("link", { name: "Explore creator profiles" }).click();
  await expect(page).toHaveURL(/\/creators$/);
});

test("every doorway in the header and footer opens a page", async ({ page, request, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hrefs = await page.locator("header a[href^='/'], footer a[href^='/']").evaluateAll((links) =>
    [...new Set(links.map((link) => new URL((link as HTMLAnchorElement).href).pathname))]);
  expect(hrefs.length).toBeGreaterThan(8);
  for (const path of hrefs) expect((await request.get(path)).status(), path).toBe(200);

  // Clicked, not only fetched: a link can point at a real page and still be caught on the way there.
  const footer = page.getByRole("contentinfo");
  for (const [group, name, path] of [
    ["FrameSetu", "Join as a Creator", "/creator/application"],
    ["FrameSetu", "Creator sign-in", "/creator/sign-in"],
  ] as const) {
    await page.goto("/help");
    if (isMobile) await footer.getByRole("button", { name: group }).tap();
    await footer.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  }
});

test("Our Story opens from navigation, search and footer and changes the vision photograph", { tag: "@shared" }, async ({ page, isMobile }) => {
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
  await expect(founders.getByRole("article", { name: "Nishant Sapkal" })).toContainText("CTO");
  await expect(founders.getByRole("article", { name: "Nishant Sapkal" })).not.toContainText("Co-Founder");
  await expect(founders.getByRole("article", { name: "Nishant Sapkal" }).locator("img")).toHaveCount(0);
  for (const [name, handle] of [["Vijay More", "i_viijaymore"], ["Bharat Thakre", "bharat_thakre_"], ["Nishant Sapkal", "nishant.sapkal"]] as const) {
    const link = founders.getByRole("article", { name }).getByRole("link", { name: "on Instagram" });
    await expect(link).toHaveAttribute("href", `https://www.instagram.com/${handle}/`);
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Built by Nishant Sapkal" }))
    .toHaveAttribute("href", "https://www.instagram.com/nishant.sapkal/");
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

test("footer: links and the Instagram button", async ({ page, isMobile }) => {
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
  await expect(saved).toHaveAttribute("href", "/shortlist");
  if (isMobile) {
    await footer.getByRole("button", { name: "Support and policies" }).tap();
    await expect(saved).toBeVisible();
    await footer.getByRole("button", { name: "For customers" }).tap();
    await expect(saved).toBeHidden();
  }
  const support = footer.getByRole("group", { name: "Support and policies" });
  await expect(support.getByRole("link", { name: "Privacy policy" })).toHaveAttribute("href", "/privacy");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await support.getByRole("link", { name: "Help & support" }).click();
  await expect(page).toHaveURL(/\/help$/);
  const help = page.getByRole("main");
  await help.getByRole("button", { name: "Creators" }).click();
  await help.getByRole("searchbox").fill("refund");
  await expect(help.getByRole("status")).toHaveText("1 answer");
  await help.getByText("How do I renew or request a refund?").click();
  await expect(help.getByText(/Renew manually/)).toBeVisible();
  await help.getByRole("searchbox").fill("xyz");
  await help.getByRole("button", { name: "Clear filters" }).click();
  await expect(help.getByRole("status")).toHaveText("7 answers");
});

test("contact support previews a guest case and preserves the draft", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/help");
  await page.getByRole("link", { name: "Contact support" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.waitForLoadState("networkidle");
  const main = page.getByRole("main");
  await main.getByRole("combobox").selectOption("Privacy request");
  await main.getByRole("combobox", { name: "Privacy request", exact: true }).selectOption("Correct my information");
  await main.locator("textarea").fill("Sample case");
  const phone = main.locator("input[type=tel]");
  await phone.fill("123");
  await main.getByRole("button", { name: "Preview support case" }).click();
  await expect(phone).toBeFocused();
  await phone.fill("0000000000");
  await main.getByRole("button", { name: "Preview support case" }).click();
  await expect(page.getByRole("dialog")).toContainText("Nothing was sent");
  await page.keyboard.press("Escape");
  await expect(main.locator("textarea")).toHaveValue("Sample case");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("footer opens terms and guest reporting validates evidence locally", async ({ page, isMobile }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  if (isMobile) await footer.getByRole("button", { name: "Support and policies" }).click();
  await footer.getByRole("link", { name: "Terms of Use" }).click();
  await expect(page).toHaveURL(/\/terms$/);
  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Expiry and refunds" }).click();
  await expect(page).toHaveURL(/#refunds$/);
  await main.getByRole("link", { name: "Ask for an appeal" }).click();
  await expect(main.getByRole("combobox")).toHaveValue("Appeal a decision");
  if (isMobile) await footer.getByRole("button", { name: "Support and policies" }).click();
  await footer.getByRole("link", { name: "Report a problem" }).click();
  await expect(page).toHaveURL(/\/report$/);
  await page.waitForLoadState("networkidle");
  await main.locator("input").first().fill("Sample profile");
  await main.getByRole("combobox").selectOption("Safety");
  await expect(main.getByRole("status")).toBeVisible();
  await main.locator("input[type=file]").setInputFiles({ name: "sample.txt", mimeType: "text/plain", buffer: Buffer.from("sample") });
  await expect(main.getByRole("alert")).toBeVisible();
  await main.getByRole("button", { name: "Remove file" }).click();
  await main.getByRole("checkbox").check();
  await expect(main.locator("input[type=tel]")).toBeVisible();
  await main.getByRole("checkbox").uncheck();
  await main.getByRole("button", { name: "Preview report" }).click();
  await expect(page.getByRole("dialog")).toContainText("Nothing was sent");
});

test("privacy policy links to device saves and the privacy request preview", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  if (isMobile) await footer.getByRole("button", { name: "Support and policies" }).click();
  await footer.getByRole("link", { name: "Privacy policy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Cookies and device storage" }).click();
  await expect(page).toHaveURL(/#storage$/);
  await expect(main.getByRole("link", { name: "View saved creators" })).toHaveAttribute("href", "/shortlist");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await main.getByRole("link", { name: "Preview a privacy request" }).click();
  await expect(main.getByRole("combobox").first()).toHaveValue("Privacy request");
  await expect(main.getByRole("combobox", { name: "Privacy request", exact: true })).toBeVisible();
});

test("shortlist keeps legacy bookmarks and limits selections independently", { tag: "@shared" }, async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/shortlist");
  await page.evaluate(() => localStorage.setItem("framesetu:shortlist", JSON.stringify([
    "bharat-thakre", "jay-satve", "monsoon-reel", "blue-jetty-pictures", "withdrawn",
  ])));
  await page.reload();
  const main = page.getByRole("main");
  const picks = main.getByRole("button", { name: /^Select / });
  await expect(picks).toHaveCount(4);
  for (let index = 0; index < 3; index++) await picks.nth(index).click();
  await expect(picks.last()).toBeDisabled();
  await page.reload();
  await expect(main.getByRole("status")).toHaveText("3 of 3 selected");
  await main.getByRole("button", { name: "Remove Bharat Thakre" }).click();
  await expect(picks.last()).toBeEnabled();
  await main.getByRole("button", { name: "Remove unavailable profile" }).click();
  await main.getByRole("button", { name: "Clear selection" }).click();
  await expect(main.getByRole("status")).toHaveText("0 of 3 selected");
  await expect(picks).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("compare creators switches matching work and keeps bookmarks on removal", { tag: "@shared" }, async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/shortlist");
  await page.evaluate(() => localStorage.setItem("framesetu:shortlist", JSON.stringify([
    "bharat-thakre", "jay-satve", "kesar-and-kohl",
  ])));
  await page.reload();
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Select Bharat Thakre" }).click();
  await main.getByRole("button", { name: "Select Jay Satve" }).click();
  await main.getByRole("link", { name: "Compare selected" }).click();
  await expect(page).toHaveURL(/\/compare$/);
  await main.getByRole("button", { name: "Pre-wedding Photography" }).click();
  await expect(main.getByRole("status")).toContainText("per session");
  await main.getByRole("button", { name: "View work by Bharat Thakre" }).click();
  await expect(page.getByRole("dialog")).toContainText("Pre-wedding");
  await page.keyboard.press("Escape");
  if (showcase) {
    await expect(main.getByRole("link", { name: "Ask for quote" })).toHaveCount(0);
    await main.getByRole("link", { name: "View services" }).first().click();
    await expect(page).toHaveURL(/\/creators\/bharat-thakre#services$/);
    await expect(main.locator("#services")).toBeVisible();
  } else {
    await main.getByRole("link", { name: "Ask for quote" }).first().click();
    await expect(page).toHaveURL(/\/enquire\?/);
    await expect(main).toContainText("₹8,000–₹18,000");
  }
  await page.goBack();
  await main.getByRole("button", { name: "Remove Jay Satve from comparison" }).click();
  await main.getByRole("link", { name: "Go to saved creators" }).click();
  await expect(main.getByRole("button", { name: "Select Jay Satve" })).toHaveAttribute("aria-pressed", "false");
  await main.getByRole("button", { name: "Select Kesar & Kohl" }).click();
  await main.getByRole("link", { name: "Compare selected" }).click();
  await expect(main.getByText("No service in common")).toBeVisible();
  await expect(main.locator(".compare-estimate strong")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("private pages fail closed and unimplemented endpoints reject requests", { tag: "@shared" }, async ({ request }) => {
  const saved = await request.get("/account/saved", { maxRedirects: 0 });
  if (showcase) {
    expect(saved.status()).toBe(307);
    expect(saved.headers().location).toBe("/shortlist");
    const destination = await request.get("/account/saved");
    expect(new URL(destination.url()).pathname).toBe("/shortlist");
    expect(destination.status()).toBe(200);
  } else {
    expect(saved.status()).toBe(404);
  }
  for (const path of ["/account/enquiries", "/account/settings", "/account/devices", "/creator/dashboard", "/creator/application/account", "/creator/leads", "/admin/reviews", "/track/example", "/creators/nobody"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const path of ["/api/v1/staff", "/api/v1/creator", "/api/v1/customer", "/api/v1/guest", "/api/webhooks/razorpay", "/api/webhooks/msg91"]) {
    const response = await request.post(path, { data: { example: true } });
    expect(response.status()).toBe(501);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect((await response.json()).error.code).toBe("NOT_IMPLEMENTED");
  }
});

test("staff sign-in stays closed outside the local staff host", { tag: "@shared" }, async ({ request }) => {
  expect((await request.get("/admin")).status()).toBe(404);
  expect((await request.get("/admin/sign-in")).status()).toBe(404);
  expect((await request.get("/admin/reviews")).status()).toBe(404);
  expect((await request.get("/admin/moderation")).status()).toBe(404);
  expect((await request.post("/api/v1/staff/moderation", { data: { action: "moderation" } })).status()).toBe(404);
  expect((await request.get("/admin/reviews/00000000-0000-4000-8000-000000000001/1")).status()).toBe(404);
  expect((await request.post("/api/v1/staff/reviews", { data: { action: "queue" } })).status()).toBe(404);
  const response = await request.post("/api/v1/staff/auth", { data: { action: "logout" } });
  expect(response.status()).toBe(404);
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("enquiry reviews and edits a mixed shortlist without sending details", async ({ page }) => {
  await page.goto("/enquire?creator=bharat-thakre&creator=kesar-and-kohl");
  const main = page.getByRole("main");
  await expect(main.getByRole("group", { name: "Kesar & Kohl" })).toBeVisible();
  await main.getByRole("radio", { name: /^Portrait Photography/ }).first().check();
  await main.getByLabel("Event type").fill("Portrait shoot");
  await main.getByLabel("Town").fill("Roha");
  await main.getByLabel("Dates are flexible").check();
  await main.getByLabel("Full name").fill("Test Customer");
  await main.getByLabel("Mobile number").fill("9000000000");
  await main.getByLabel("I agree", { exact: false }).check();
  await main.getByRole("button", { name: "Review enquiry" }).click();
  await expect(main.getByRole("heading", { name: /Review your/ })).toBeVisible();
  await expect(main).toContainText("Portrait Photography");
  await expect(main).toContainText("Nothing will be sent");
  await expect(page).not.toHaveURL(/9000000000/);
  await main.getByRole("button", { name: "Edit enquiry" }).click();
  await expect(main.getByLabel("Town")).toHaveValue("Roha");
  await main.getByRole("button", { name: "Remove Kesar & Kohl" }).click();
  await expect(main.getByLabel("I agree", { exact: false })).not.toBeChecked();
});

test("quick enquiry keeps the selected service and returns focus to the filtered card", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 610 });
  await page.goto("/creators?town=Alibag");
  const card = page.locator('[data-slug="bharat-thakre"]');
  await card.getByRole("button", { name: "Show the portrait photo" }).click();
  const trigger = card.getByRole("button", { name: "Quick enquiry with Bharat Thakre" });
  await trigger.click();
  const modal = page.getByRole("dialog", { name: "Quick enquiry with Bharat Thakre" });
  await expect(modal.getByRole("radio", { name: /^Portrait Photography/ })).toBeChecked();
  await expect(modal.getByLabel("Town")).toHaveValue("Alibag");
  await modal.getByLabel("Event type").fill("Portrait");
  await modal.getByLabel("Dates are flexible").check();
  await modal.getByLabel("Full name").fill("Test Guest");
  await modal.getByLabel("Mobile number").fill("9000000000");
  await modal.getByLabel("I agree").check();
  await modal.getByRole("button", { name: "Review enquiry" }).click();
  await modal.getByRole("button", { name: "Preview confirmation" }).click();
  await expect(modal).toContainText("Nothing was sent");
  await expect(modal).toContainText("Portrait Photography");
  await modal.getByRole("button", { name: "Back to results" }).click();
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/creators\?town=Alibag$/);
  await trigger.click();
  await expect(modal.getByLabel("Mobile number")).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
});

test("the enquiry slip follows what is typed, and the button stays in reach", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/enquire?creator=bharat-thakre");
  const main = page.getByRole("main");
  const slip = main.getByRole("complementary", { name: "Your enquiry so far" });
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Ask Bharat Thakre about your date.");
  await expect(main.getByText("0 of 4 added")).toBeVisible();
  await expect(main.getByRole("button", { name: "Review enquiry" })).toBeInViewport();

  await main.getByRole("radio", { name: /^Pre-wedding Photography/ }).check();
  await expect(slip).toContainText("₹8,000–₹18,000");
  await expect(slip.getByRole("img")).toHaveAccessibleName(/twirling/);

  await main.getByRole("button", { name: "Engagement" }).click();
  await expect(main.getByLabel("Event type")).toHaveValue("Engagement");
  await main.getByRole("button", { name: "Pen", exact: true }).click();
  await expect(main.getByText("Bharat Thakre has listed Pen.")).toBeVisible();
  await main.getByLabel("Town").fill("Karjat");
  await expect(main.getByText(/hasn’t listed Karjat\. You can still ask\./)).toBeVisible();
  await main.getByLabel("Dates are flexible").check();
  await main.getByLabel("Full name").fill("Test Guest");
  await main.getByLabel("Mobile number").fill("9000000000");
  await expect(main.getByText("Ready to review")).toBeVisible();
  await expect(main.locator(".slip-corner[data-on]")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("confirmation shows the reviewed recipients without persisting contact information", async ({ page }) => {
  await page.goto("/enquire?creator=jay-satve&creator=bharat-thakre");
  const main = page.getByRole("main");
  await main.getByLabel("Event type").fill("Wedding");
  await main.getByLabel("Town").fill("Roha");
  await main.getByLabel("Dates are flexible").check();
  await main.getByLabel("Full name").fill("Test Guest");
  await main.getByLabel("Mobile number").fill("9000000000");
  await main.getByLabel("I agree").check();
  await main.getByRole("button", { name: "Review enquiry" }).click();
  await main.getByRole("button", { name: "Preview confirmation" }).click();
  await expect(page).toHaveURL(/enquire\/confirmation$/);
  await expect(main).toContainText("Bharat Thakre");
  await expect(main).toContainText("Jay Satve");
  await expect(main).not.toContainText("9000000000");
  await page.reload();
  await expect(main).toContainText("Preview unavailable");
});

test("footer opens guest tracking and the demo code reveals no private data", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/help");
  const footer = page.getByRole("navigation", { name: "Footer" });
  if (isMobile) await footer.getByRole("button", { name: "For customers" }).click();
  await footer.getByRole("link", { name: "Track enquiry" }).click();
  await expect(page).toHaveURL(/\/track$/);
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Use sample details" }).click();
  await main.getByRole("button", { name: "Preview verification" }).click();
  const code = main.getByLabel("Six-digit code");
  await code.fill("000000");
  await main.getByRole("button", { name: "Check demo code" }).click();
  await expect(main.getByRole("alert")).toBeVisible();
  await main.getByRole("button", { name: "Change details" }).click();
  await expect(main.getByLabel("Enquiry reference")).toHaveValue("FS-DEMO-1042");
  await main.getByRole("button", { name: "Preview verification" }).click();
  await code.fill("482916");
  await main.getByRole("button", { name: "Check demo code" }).click();
  await expect(main.getByRole("heading", { name: "Preview complete" })).toBeVisible();
  await expect(page).toHaveURL(/\/track$/);
  await main.getByRole("button", { name: "Start again" }).click();
  await expect(main.getByLabel("Mobile number")).toHaveValue("");
  await expect(main.getByRole("link", { name: /Contact support/ })).toHaveAttribute("href", "/contact");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("My Enquiries only shows explicitly saved samples", async ({ page, isMobile }) => {
  test.skip(process.env.FRAMESETU_LOCAL_AUTH !== "1", "Run pnpm test:auth with disposable PostgreSQL");
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/help");
  const footer = page.getByRole("navigation", { name: "Footer" });
  if (isMobile) await footer.getByRole("button", { name: "For customers" }).click();
  await footer.getByRole("button", { name: "My enquiries" }).click();
  const modal = page.locator(".customer-entry");
  await modal.getByLabel("Mobile number").fill(String(9000000000 + Math.floor(Math.random() * 9999999)));
  await modal.getByText("Send code").click();
  await modal.getByLabel("Six-digit code").fill(await modal.locator("#demo-code strong").innerText());
  await modal.getByRole("checkbox").check();
  await modal.getByText("Create account").click();
  const main = page.getByRole("main");
  await expect(main).toContainText("No linked enquiries yet");
  await main.getByText("Add a guest enquiry").click();
  await main.getByText("Use sample details").click();
  await main.getByText("Preview verification").click();
  await main.getByLabel("Six-digit code").fill("482916");
  await main.getByText("Check demo code").click();
  await main.getByText("Open sample enquiry").click();
  await main.getByText("Save sample to My Enquiries").click();
  await page.getByRole("dialog").getByRole("button", { name: "Save sample" }).click();
  await main.getByText("View My Enquiries").click();
  await main.getByText("Replies and history").click();
  await expect(main).toContainText("₹42,000");
  await main.getByRole("button", { name: "Closed" }).click();
  await expect(main).toContainText("No closed enquiries");
  await main.getByText("Show all").click();
  await main.getByText("Remove from My Enquiries").click();
  await page.getByRole("dialog").getByText("Remove enquiry").click();
  await expect(main).toContainText("No linked enquiries yet");
});

test("customer access opens in place and returns focus on dismissal", async ({ page, isMobile }) => {
  await page.goto("/help");
  const footer = page.getByRole("navigation", { name: "Footer" });
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Sign in", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Sign in" });
  await expect(modal.getByLabel("Mobile number")).toBeVisible();
  // Creators are offered their own way in, without a chooser in front of everyone else.
  await expect(modal.getByRole("link", { name: "Creator sign-in" })).toHaveAttribute("href", "/creator/sign-in");
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  if (isMobile) await footer.getByRole("button", { name: "For customers" }).click();
  for (const name of ["Sign in", "My enquiries"]) {
    const trigger = footer.getByRole("button", { name, exact: true });
    await trigger.click();
    await modal.getByText("Continue as guest").click();
    await expect(trigger).toBeFocused();
    await expect(page).toHaveURL(/\/help$/);
  }
});

test("the sixth digit of a sign-in code sends it without another press", async ({ page }) => {
  let sent: string | undefined;
  await page.route("**/api/v1/customer/auth", (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "verify") sent = body.code;
    const replies: Record<string, string> = { status: "guest", start: "ok", verify: "wrong" };
    return route.fulfill({ json: { status: replies[body.action] } });
  });
  await page.goto("/help");
  await page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true }).click();
  const modal = page.locator(".customer-entry");
  await modal.getByLabel("Mobile number").fill("9000000001");
  await modal.getByRole("button", { name: "Send code" }).click();
  const code = modal.getByLabel("Six-digit code");
  await expect(code).toBeFocused();
  await code.pressSequentially("12345");
  expect(sent).toBeUndefined();
  await code.pressSequentially("6");
  await expect(modal.getByRole("alert")).toContainText("match");
  expect(sent).toBe("123456");
});

test("completion and review require confirmed work and publication consent", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/track/preview/completion");
  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Track enquiry" }).click();
  await main.getByText("Use sample details").click();
  await main.getByText("Preview verification").click();
  await main.getByLabel("Six-digit code").fill("482916");
  await main.getByText("Check demo code").click();
  await main.getByText("Open sample enquiry").click();
  await expect(main.getByText("Completion and review")).toHaveCount(0);
  await main.getByText("Review booking").click();
  await main.getByLabel("Yes").check();
  await main.getByLabel("Prefer not to say").first().check();
  await main.getByLabel("Prefer not to say").last().check();
  await main.getByText("Save response").click();
  await main.getByRole("link", { name: "Back to enquiry" }).first().click();
  await main.getByText("Completion and review").click();
  await main.getByLabel("No, there’s a problem").check();
  await main.getByText("Record problem").click();
  await expect(main.getByText("Completion disputed")).toBeVisible();
  await expect(main.getByText("Write a review")).toHaveCount(0);
  await main.getByLabel("Yes, completed").check();
  await main.getByText("Confirm completion").click();
  await main.getByText("Write a review").click();
  await main.getByLabel("4 out of 5").check();
  await main.getByLabel("Your experience").fill("Lovely portraits");
  await main.getByText("Submit review").click();
  await expect(main.getByRole("checkbox")).toBeFocused();
  await main.getByRole("checkbox").check();
  await main.getByText("Submit review").click();
  await expect(main.getByText("A customer in Alibag")).toBeVisible();
  await main.getByText("Edit review").click();
  await main.getByLabel("Public name").fill("Guest");
  await main.getByRole("checkbox").check();
  await main.getByText("Submit revision").click();
  await expect(main.getByText("Guest", { exact: true })).toBeVisible();
  await main.getByRole("button", { name: "Withdraw review" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Withdraw review" }).click();
  await expect(main.getByText("Lovely portraits")).toHaveCount(0);
  await main.getByText("Return to enquiry").click();
  await expect(main.getByRole("article").getByText("Review withdrawn")).toBeVisible();
});

test("booking response separates confirmation, corrections and cancellation", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/track");
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Use sample details" }).click();
  await main.getByRole("button", { name: "Preview verification" }).click();
  await main.getByLabel("Six-digit code").fill("482916");
  await main.getByRole("button", { name: "Check demo code" }).click();
  await main.getByRole("button", { name: "Open sample enquiry" }).click();
  await main.getByRole("link", { name: "Review booking" }).click();
  await main.getByLabel("Not yet").check();
  await main.getByRole("button", { name: "Decide later" }).click();
  await expect(main.getByRole("status")).toHaveText("Awaiting confirmation");
  await main.getByRole("button", { name: "Answer now" }).click();
  await main.getByLabel("No", { exact: true }).check();
  await main.getByLabel("What happened?").fill("Sample dispute");
  await main.getByRole("button", { name: "Record dispute" }).click();
  await expect(main.getByRole("status")).toHaveText("Booking disputed");
  await main.getByRole("button", { name: "Correct my response" }).click();
  await main.getByLabel("Yes").check();
  await main.getByRole("group", { name: /22 March/ }).getByLabel("Correct").check();
  await main.getByRole("group", { name: /total of/ }).getByLabel("Different").check();
  await main.getByRole("button", { name: "Save correction" }).click();
  await expect(main.getByRole("status")).toHaveText("Booking confirmed");
  await expect(main).toContainText("Different");
  await main.getByText("Earlier responses").click();
  await expect(main).toContainText("Sample dispute");
  await main.getByRole("button", { name: "Report a cancellation" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Record cancellation" }).click();
  await expect(main.getByRole("status")).toHaveText("Cancellation reported");
  await main.getByRole("link", { name: "Back to enquiry" }).first().click();
  await expect(main).toContainText("Cancellation reported");
  await main.getByRole("link", { name: "View booking response" }).click();
  await expect(main.getByRole("status")).toHaveText("Cancellation reported");
  await page.reload();
  await expect(main.getByRole("link", { name: "Track enquiry" })).toBeVisible();
});

test("sample enquiry isolates withdrawals and requires a new tracking preview after refresh", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/track/preview");
  const main = page.getByRole("main");
  await expect(main).not.toContainText("FS-DEMO-1042");
  await main.getByRole("link", { name: "Track enquiry" }).click();
  await main.getByRole("button", { name: "Use sample details" }).click();
  await main.getByRole("button", { name: "Preview verification" }).click();
  await main.getByLabel("Six-digit code").fill("482916");
  await main.getByRole("button", { name: "Check demo code" }).click();
  await main.getByRole("button", { name: "Open sample enquiry" }).click();
  await expect(main.getByRole("article")).toHaveCount(3);
  await main.getByRole("link", { name: "Compare quotes" }).click();
  await expect(main.getByRole("table")).toContainText("₹36,000");
  await expect(main.getByRole("table")).not.toContainText("₹38,000");
  await main.getByRole("button", { name: "Differences only" }).click();
  await expect(main.getByRole("rowheader", { name: "Travel" })).toHaveCount(0);
  await main.getByRole("button", { name: "Mark as preferred" }).last().click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm preference" }).click();
  await expect(main.getByRole("status")).toContainText("Marigold Hour");
  await main.getByRole("link", { name: "View quote" }).last().click();
  await expect(main.getByRole("button", { name: "Remove preference" })).toBeVisible();
  await main.getByRole("link", { name: "Compare quotes" }).click();
  await main.getByRole("link", { name: "View quote" }).first().click();
  await expect(main.getByRole("heading", { name: /Quote from Tamarind/ })).toBeVisible();
  await expect(main).toContainText("₹30,000 on delivery");
  await main.getByRole("button", { name: "Mark as preferred" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm preference" }).click();
  await main.getByRole("link", { name: /V1/ }).click();
  await expect(main.getByRole("button", { name: "Mark as preferred" })).toHaveCount(0);
  await expect(main).toContainText("₹28,000 on delivery");
  await main.getByRole("link", { name: "See current quote" }).click();
  await expect(main.getByRole("button", { name: "Remove preference" })).toBeVisible();
  await main.getByRole("link", { name: "Back to enquiry" }).click();
  await expect(main).toContainText("Preferred quote");
  await main.getByText("Previous quotes").click();
  await expect(main.getByText(/₹38,000/)).toBeVisible();
  await main.getByRole("button", { name: "Stop sharing with Tamarind Lane Studio" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Keep sharing" }).click();
  await expect(main.getByText(/₹38,000/)).toBeVisible();
  await main.getByRole("button", { name: "Stop sharing with Tamarind Lane Studio" }).click();
  await dialog.getByRole("button", { name: "Stop sharing" }).click();
  await expect(main.getByText(/₹38,000/)).toHaveCount(0);
  await expect(main.getByRole("status")).toContainText("2 of 3");
  await expect(main.getByText(/ceremony start time/)).toBeVisible();
  await page.goBack();
  await expect(main).toContainText("Quote unavailable");
  await main.getByRole("link", { name: "Back to enquiry" }).click();
  await main.getByRole("link", { name: "Compare quotes" }).click();
  await expect(main.getByRole("table")).not.toContainText("Tamarind Lane");
  await expect(main).toContainText("Only one current quote");
  await main.getByRole("link", { name: "Back to enquiry" }).click();
  await main.getByRole("button", { name: "Withdraw request" }).click();
  await dialog.getByRole("button", { name: "Withdraw request" }).click();
  await expect(main.getByRole("status")).toHaveText("Request withdrawn.");
  await page.reload();
  await expect(main.getByRole("link", { name: "Track enquiry" })).toBeVisible();
  await expect(main).not.toContainText("FS-DEMO-1042");
});

test("homepage categories link to matching creator services", { tag: "@shared" }, async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#categories");
  const section = page.getByRole("region", { name: /Browse by category/ });
  await section.getByRole("button", { name: "Beauty & Makeup" }).click();
  await expect(section.getByRole("link", { name: "Bridal Makeup" })).toBeVisible();
  await section.getByRole("button", { name: "Films & Videography" }).click();
  await expect(section.getByRole("list", { name: "Beauty & Makeup services" })).toHaveCount(0);
  await section.getByRole("list", { name: "Films & Videography services" }).getByRole("link", { name: "Drone Videography" }).click();
  await expect(page.locator(".creator-card h2")).toHaveText(["Long Take Films"]);
});

test("homepage service index exposes the full catalogue without broadening empty searches", { tag: "@shared" }, async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#categories");
  const section = page.getByRole("region", { name: /Browse by category/ });
  for (const [name, count] of [["Photography", 14], ["Films & Videography", 7], ["Beauty & Makeup", 9]] as const) {
    await section.getByRole("button", { name, exact: true }).click();
    await section.getByText(`All ${count} services`).click();
    await expect(section.getByRole("list", { name: `All ${name} services` }).getByRole("link")).toHaveCount(count);
  }
  await section.getByRole("link", { name: /Makeup Training/ }).click();
  await expect(page.getByRole("heading", { name: "No listings for Makeup Training yet" })).toBeVisible();
  await expect(page.locator(".creator-card")).toHaveCount(0);
});
