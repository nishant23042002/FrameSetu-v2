# Local foundation

Use Node 24, pnpm 10.34.5 and Docker Desktop. Run pnpm install --frozen-lockfile. Start the preview with pnpm dev and open http://localhost:3000. If port 3000 is busy, use pnpm --filter @framesetu/web dev --port 3418 and visit http://localhost:3418. For verification run pnpm check, pnpm exec playwright install chromium and pnpm test:e2e. The browser suite starts its own production build server on port 3417.

For PostgreSQL, copy .env.example to .env only if it does not exist. Set FRAMESETU_LOCAL_DB_PASSWORD to a randomly generated local password. Never use a live credential. Run pnpm db:up, then pnpm db:check. The isolated DB listens on 127.0.0.1:15432. Use pnpm db:down to stop it and preserve the named volume. Do not share the volume with another project.

For a phone preview through a local proxy, set `FRAMESETU_DEV_HOST` in `apps/web/.env.local` to the trusted LAN hostname or IP address without a scheme or port. Restart the web dev server after changing it.

The database check only reads server metadata. The local PostgreSQL bootstrap account is for isolated development. Runtime roles, migrations, authentication and permissions belong to Stage 2. No provider keys or production data are required.

Set PLAYWRIGHT_SKIP_BROWSER_GC=1 before installing Chromium on a shared development machine to retain browser versions used by other projects. The local browser checks run on Chromium with simulated viewports.
