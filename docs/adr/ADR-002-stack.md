# ADR-002: TypeScript monorepo stack

- Status: Accepted
- Date: 2027-01-01

## Decision
Use Node.js 26 LTS, pnpm 12 workspaces, TypeScript strict mode, Fastify 5, React 19 + Vite 8, PostgreSQL 18, Prisma ORM 8 for PostgreSQL, and Zod 4.

## Rationale
The stack is TypeScript-first and keeps frontend, API, and shared contracts in one repository. Fastify is a small HTTP boundary without requiring a large application framework. PostgreSQL provides the transaction and constraint features needed by the inventory domain.

## Trade-offs
The team must understand PostgreSQL and transaction semantics rather than relying on ORM abstractions. Prisma ORM 8 is a new major release with a changed contract/query model; use its PostgreSQL GA path and isolate it behind the database package. Lock dependencies before CI is made mandatory.

## Alternatives
NestJS was considered but deferred to avoid imposing framework-level structure before module boundaries are proven. Next.js was considered but Vite keeps the web client separate from the API deployment boundary.
