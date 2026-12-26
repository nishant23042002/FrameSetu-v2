import { readFileSync } from "node:fs";

const allowed = {
  "apps/web": ["contracts", "ui", "operations-contracts"],
  "apps/functions": ["core", "database", "operations-contracts"],
  "packages/ui": [],
  "packages/contracts": [],
  "packages/core": ["contracts"],
  "packages/operations-contracts": [],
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
console.log("Workspace dependency boundaries passed.");
