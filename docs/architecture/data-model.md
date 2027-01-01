# Relational data model — superseded by Phase 02.2

The initial logical baseline has been finalized into a physical model.

See:
- [Physical data model and ERDs](physical-data-model.md)
- [Prisma ORM 8 contract](../../packages/database/prisma/contract.prisma)
- [Database package and migration workflow](../../packages/database/README.md)

The approved physical conventions are UUID keys, NUMERIC(20,6) stock quantities, NUMERIC(20,10) UOM conversion factors, a dedicated in-transit location per transfer, append-only movement history, aggregate and lot balance projections, and a current serial-position projection backed by movement history.

The owner approved exact six-decimal quantity conversion with rejection (not silent rounding) when the result exceeds the supported scale.

Important: authored contract source is not the same as a validated/generated contract. The Prisma CLI must emit contract.json and contract.d.ts, plan the initial migration, and verify the migrated PostgreSQL schema before this phase is considered complete.
