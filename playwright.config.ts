import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3417";
export default defineConfig({
  testDir: "./tests/e2e",
  grep: process.env.FRAMESETU_SHOWCASE === "1" ? /@shared|@showcase/ : /^(?!.*@showcase)/,
  use: {
    baseURL,
    channel: process.env.FRAMESETU_BROWSER === "msedge" ? "msedge" : undefined,
  },
  webServer: {
    command: process.env.FRAMESETU_LOCAL_AUTH === "1"
      ? "pnpm --filter @framesetu/web dev --hostname 127.0.0.1 --port 3417"
      : "pnpm --filter @framesetu/web start --port 3417",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60000,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
