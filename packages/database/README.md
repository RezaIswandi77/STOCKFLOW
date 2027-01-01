# Database package

PostgreSQL 18 is the development database. Prisma ORM 8 is selected for the PostgreSQL integration.

The physical Prisma contract, generated contract artifacts, and first migration are deliberately not added in this foundation commit. They must follow the reviewed relational model and explicit constraints, not be generated from an incomplete conceptual sketch.

Prisma ORM 8 uses a data contract rather than the Prisma 7 `schema.prisma` workflow. For PostgreSQL, the official setup currently uses `@prisma/orm-postgres`, its platform packages, `pg`, `temporal-polyfill`, `dotenv`, and the `prisma` CLI. See the [official PostgreSQL quickstart](https://www.prisma.io/docs/prisma-orm/quickstart/existing-app/postgresql).

When the contract is authored:
1. Define and review relational keys, uniqueness, check constraints, and delete behavior.
2. Emit the contract artifacts.
3. Plan and inspect the baseline migration.
4. Apply it only to the local development database.
5. Verify the resulting PostgreSQL schema and migration state.
