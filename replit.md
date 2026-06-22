# Social Roulette

One random conversation per day with someone nearby who shares an interest. Chat for 24 hours — then it's gone.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port assigned by workflow)
- `pnpm --filter @workspace/social-roulette run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, Tailwind CSS, React Query, Wouter

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle table definitions (users, interests, userInterests, matches, messages)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/social-roulette/src/pages/` — Frontend pages (home, setup, chat, history, profile, stats)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)

## Architecture decisions

- **Single hardcoded user (id=1)**: No auth system — the "current user" is always id=1. Great for prototyping; add auth later.
- **OpenAPI-first**: All API contracts live in `openapi.yaml`. After any spec change, run codegen before touching the frontend.
- **One match per day**: Enforced server-side by checking for existing matches since midnight.
- **Interest-based matching**: Spin finds users who share at least one interest; picks randomly among candidates.
- **24-hour chat window**: `expiresAt` is set to end-of-day on spin; shown in the chat UI as a countdown.

## Product

- **Setup**: Enter name, city, bio, pick interests from a curated grid of 24 options
- **Spin**: One daily match with a nearby stranger who shares an interest — "flip the card"
- **Chat**: 24-hour message thread, polled every 3 seconds for a real-time feel
- **History**: All past matches with shared interests and message counts
- **Profile**: Edit your name, city, bio, and interests
- **Stats**: Total matches, messages sent, your top interests

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any change to `lib/api-spec/openapi.yaml`, always run `pnpm --filter @workspace/api-spec run codegen` before touching frontend code
- After schema changes in `lib/db/src/schema/`, run `pnpm run typecheck:libs` to rebuild declarations before the api-server will see them
- The `db.query.*` relational API requires the schema to be passed to `drizzle()` — it already is in `lib/db/src/index.ts`
- Dynamic imports of `@workspace/db` inside route handlers don't work reliably — always use static imports at the top of route files

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
