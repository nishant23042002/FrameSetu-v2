# FrameSetu V2

FrameSetu helps people in Raigad, Maharashtra discover photographers, filmmakers and makeup artists through their work. The website uses Next.js, React and TypeScript in a pnpm workspace.

## Current preview

The homepage includes responsive navigation, light and dark themes, a swipeable hero and an interactive [Inspiration gallery](apps/web/src/features/inspiration). Visitors can browse by style and open full-size photographs. The hero and gallery use local assets, with creator credits and links to stock sources where applicable.

Search offers suggestions and section shortcuts. Customer sign-in uses a modal and a PostgreSQL-backed session. Local development uses a dummy OTP by default. See the [customer sign-in setup](docs/runbooks/local-development.md#customer-sign-in) for the single-number 2Factor test. Enquiries and account history remain previews. The site sets `noindex` and `nofollow`.

## Run locally

Use Node.js 24 and pnpm 10.34.5.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The homepage works without provider keys or a database. See the [local development guide](docs/runbooks/local-development.md) for phone preview and optional PostgreSQL setup.

## Verify

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e
```

`pnpm check` verifies workspace boundaries, lint, types, unit tests and the production build. The browser suite starts the built site on port 3417. The first build needs network access to fetch fonts.

## Project structure

| Path | Purpose |
| --- | --- |
| [apps/web](apps/web) | Next.js application, homepage features, route boundaries and public assets |
| [apps/functions](apps/functions) | Server-side functions foundation |
| [packages](packages) | Shared contracts, domain rules, database boundaries and UI |
| [database](database) and [infra](infra) | Local fixtures and infrastructure notes |
| [tests](tests) | Unit, browser and database checks |
| [assets/brand](assets/brand) | Logo sources, exports and brand previews |
| [docs/architecture](docs/architecture) | Product decisions, security, integrations and build order |
| [docs/design](docs/design) | Design studies, screen indexes and interactive prototypes |

The design prototypes simulate journeys with sample data. Open the [homepage study](docs/design/phase-3/homepage.html) or the [discovery walkthrough](docs/design/phase-4/index.html) locally in a browser. See the [architecture](docs/architecture/FrameSetu-V2-Architecture.md) and [launch readiness register](docs/decisions/launch-readiness.md) for production requirements.
