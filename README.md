# STOCKFLOW

Inventory and warehouse operations system for a multi-warehouse distributor.

STOCKFLOW is an engineering portfolio project focused on inventory integrity, auditable stock movements, unit conversion, lot/serial traceability, and concurrency-safe operations.

## MVP scope
Product catalog, UOM conversion, warehouses, receipts/issues, inventory ledger and balances, lot/expiry and serial tracking, transfers with partial receipt, adjustments, stock counts, authorization, audit events, and basic reporting. Accounting, procurement automation, CRM, forecasting, bin optimization, and multi-organization SaaS tenancy are out of scope.

## Technology
Node.js 26 LTS, pnpm 12, TypeScript strict, Fastify 5, React 19 + Vite 8, PostgreSQL 18, Prisma ORM 8 (PostgreSQL), Zod 4. Architecture decisions are in [docs/adr](docs/adr/).

## Layout
- apps/api: HTTP API and application entry points
- apps/web: browser application
- packages/contracts: shared runtime/API contracts
- packages/database: PostgreSQL and Prisma integration
- docs: architecture, domain, security, API, and decision records

## Local development
Prerequisites: Node.js 26, pnpm 12, Docker with Compose.
1. Install: `pnpm install`
2. Copy `.env.example` to `.env`.
3. Start PostgreSQL: `docker compose up -d postgres`
4. Start API: `pnpm dev:api`
5. Start web: `pnpm dev:web`

API health: `http://localhost:3000/health`. The database contract and first migration are deferred until the physical model and constraints are reviewed. Never run migration commands against a shared or production database.

## Engineering rules
- Stock writes go through application use cases; HTTP handlers never update balances directly.
- Posted movements are immutable. Corrections are new, traceable movements.
- Ledger and balance projections update atomically.
- Stock-changing commands are concurrency-safe and idempotent.
- Authorization is server-side and warehouse-scoped.
- PostgreSQL constraints protect invariants wherever possible.
- Integration tests use PostgreSQL for transaction, lock, and constraint behavior.
- Never claim a build, migration, or test passed unless it was executed.

## Status
Phase 02 foundation branch: `phase-02/architecture-foundation`. This branch contains architecture documentation and an application skeleton. A generated pnpm lockfile, verified installation/build, physical database contract, and initial migration remain follow-up work; they are not represented as complete.
