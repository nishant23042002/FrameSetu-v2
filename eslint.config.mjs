import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

const restrictImports = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

export default [
  { ignores: ["**/.next/**", "**/next-env.d.ts", "assets/**", "coverage/**", "playwright-report/**", "test-results/**"] },
  { files: ["**/*.ts", "**/*.tsx"], rules: js.configs.recommended.rules },
  ...ts.configs.recommended,
  {
    // The standalone design review scripts run as CommonJS in Node.
    files: ["docs/design/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}", "packages/ui/src/**/*.tsx"],
    plugins: { "@next/next": next, "react-hooks": hooks },
    settings: { next: { rootDir: "apps/web/" } },
    rules: {
      ...next.configs["core-web-vitals"].rules,
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}", "packages/ui/src/**/*.{ts,tsx}"],
    ignores: ["apps/web/src/server/environment.ts"],
    rules: restrictImports(["@framesetu/database*", "@framesetu/core*", "@framesetu/functions*", "pg", "kysely", "sharp", "**/packages/database/**", "**/apps/functions/**"]),
  },
  {
    files: ["apps/web/src/server/environment.ts"],
    rules: restrictImports(["@framesetu/database*", "@framesetu/core*",  "pg", "kysely", "sharp", "**/packages/database/**", "**/apps/functions/**"]),
  },
  {
    files: ["apps/web/src/features/**/*.{ts,tsx}", "packages/ui/src/**/*.{ts,tsx}"],
    rules: restrictImports(["@framesetu/database*", "@framesetu/core*", "@framesetu/functions*", "pg", "kysely", "sharp", "@framesetu/operations-contracts*", "**/server/**", "**/packages/**"]),
  },
  {
    files: ["packages/core/src/**/*.ts"],
    rules: restrictImports(["@framesetu/database*", "@framesetu/functions*", "pg", "kysely", "sharp", "next", "**/database/**", "**/apps/**"]),
  },
];
