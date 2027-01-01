# ADR-006: Prisma ORM 8 for PostgreSQL

- Status: Accepted
- Date: 2027-01-01

## Context

Prisma ORM 8 became generally available for PostgreSQL in December 2026. It replaces the Prisma 7 `schema.prisma` workflow with a data contract and changes the client/query API. Other database targets are not at the same maturity level.

## Decision

Use Prisma ORM 8 only for PostgreSQL. Keep it behind the database package boundary. Author the physical contract after the relational model, keys, numeric policy, and movement constraints have been reviewed.

## Consequences

Do not copy Prisma 7 examples such as `@prisma/client`, `schema.prisma`, `prisma generate`, or `migrate dev` into this repository. Prisma 8 uses its PostgreSQL platform packages, a contract file, emitted contract artifacts, and the new migration commands. PostgreSQL integration tests remain mandatory for concurrency and constraint behavior.

Reference: https://www.prisma.io/docs/prisma-orm/quickstart/existing-app/postgresql
