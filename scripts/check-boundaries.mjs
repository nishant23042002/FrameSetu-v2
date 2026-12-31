import { readFileSync, readdirSync } from "node:fs";

const allowed = {
  "apps/web": ["functions", "contracts", "ui", "operations-contracts"],
  "apps/functions": ["core", "database", "operations-contracts"],
  "packages/ui": [],
  "packages/contracts": [],
  "packages/core": ["contracts"],
  "packages/operations-contracts": ["contracts"],
  "packages/database": ["core"],
};

for (const [folder, permitted] of Object.entries(allowed)) {
  const manifest = JSON.parse(readFileSync(`${folder}/package.json`, "utf8"));
  const dependencies = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
  for (const dependency of dependencies) {
    if (dependency.startsWith("@framesetu/") && !permitted.includes(dependency.slice("@framesetu/".length))) {
      throw new Error(`${folder} cannot depend on ${dependency}`);
    }
  }
}
// The operation adapter is server-only. Never expose it to client components.
for (const path of readdirSync("apps/web/src", { recursive: true })) {
  if (!/\.tsx?$/.test(path) || path.endsWith(".test.ts")) continue;
  const source = readFileSync("apps/web/src/" + path, "utf8");
  if (source.includes("@framesetu/functions") && !source.includes('import "server-only"') && !(path.replaceAll("\\", "/") === "server/environment.ts" && !source.replace("@framesetu/functions/connection", "").includes("@framesetu/functions"))) {
    throw new Error("Function imports require a server-only boundary");
  }
}
console.log("Workspace dependency boundaries passed.");
