import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Keep development credentials outside the local Docker and Next.js environments.
  envFiles: [".env.neon"],
  auth: false,
  // The linked branch is for temporary development checks.
  branch: (branch) => {
    return !branch.isDefault && !branch.exists ? { ttl: "7d" } : {};
  },
});
