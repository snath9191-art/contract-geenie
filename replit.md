# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Quick Agreements app (`artifacts/agreements`)

Homeowner + contractor agreement signing tool. Flow:
1. Homeowner fills `/new`, signs, submits → backend creates agreement and emails the contractor a sign link.
2. Contractor opens `/sign/:shareToken`, signs → backend marks fully_signed and emails both parties a signed copy.

- Email is sent via the Resend integration (`artifacts/api-server/src/lib/resend.ts` — never cache the client). The `from_email` configured in the user's Resend connection is used.
- DB schema: `lib/db/src/schema/agreements.ts` (drizzle).
- Routes: `artifacts/api-server/src/routes/agreements.ts`.
