import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: { alias: {
    "server-only": resolve("apps/web/node_modules/server-only/empty.js"),
    "@framesetu/functions/connection": resolve("apps/functions/src/connection.ts"),
    "@framesetu/functions": resolve("tests/integration/functions.ts"),
  } },
  test: {
    include: ["tests/integration/**/*.test.ts"],
    hookTimeout: 60000,
    testTimeout: 20000,
    fileParallelism: false,
  },
});
