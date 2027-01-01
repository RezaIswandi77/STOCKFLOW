# Database package

STOCKFLOW uses PostgreSQL 18 and Prisma ORM 8. The reviewed physical model is documented in ../../docs/architecture/physical-data-model.md; the Prisma 8 source contract is prisma/contract.prisma.

## Configuration

The workspace permits the esbuild install script explicitly through pnpm-workspace.yaml; other dependency build scripts remain subject to pnpm approval.

- prisma.config.ts loads the repository-root .env and points Prisma at prisma/contract.prisma.
- Set DATABASE_URL in the repository-root .env. Never commit real credentials.
- Node.js 26 and pnpm 12 are required by the repository toolchain.
- The contract uses NUMERIC(20,6) for inventory quantities and NUMERIC(20,10) for UOM conversion factors.

## Prisma ORM 8 commands

Run from this package directory:

```sh
pnpm prisma:version
pnpm prisma:contract:emit
pnpm exec prisma migration plan --name init
pnpm exec prisma migration show <generated-migration-directory>
pnpm prisma:db:migrate
pnpm prisma:db:verify
pnpm exec prisma migration check
```

The migration planner must be reviewed before applying. Prisma ORM 8 writes TypeScript migration artifacts and contract snapshots; this is not the Prisma 7 schema.prisma / migrate dev workflow.

## PostgreSQL integration tests

```sh
DATABASE_URL=<test-database-url> pnpm test:integration
```

Tests require a dedicated disposable PostgreSQL database whose schema has been migrated. Do not point them at production or a database containing user data.

## Integrity boundary

The contract defines relational structure, foreign keys, uniqueness, indexes, native types and delete behavior. Cross-row invariants still require reviewed PostgreSQL constraints/triggers and transactional domain logic. In particular:
- nonnegative balance and lot-balance constraints;
- positive UOM conversion and transaction quantities;
- transfer source/destination inequality and cumulative partial receipt caps;
- balanced internal transfer movement groups;
- lot/serial tracking mode enforcement and exact serial-count agreement;
- immutable posted ledger history.

Do not mark Phase 02.2 complete until the generated contract artifacts, migration plan, reviewed database migration, PostgreSQL verification and integration tests have actually run successfully.
