# System overview

## Context
STOCKFLOW is a single-organization-per-deployment inventory and warehouse operations system for a multi-warehouse distributor. The first release is a modular monolith, not a collection of networked services.

## Runtime components
- Web: React application for operators, warehouse managers, and administrators.
- API: Fastify HTTP boundary, authentication, authorization, validation, and application use cases.
- Contracts: shared request/response schemas and inferred TypeScript types.
- Database: PostgreSQL as durable storage for transaction records and inventory projections.
- Database package: Prisma ORM 8 PostgreSQL integration.

## Dependency direction
HTTP routes depend on application use cases. Use cases depend on domain rules and ports. Infrastructure implements persistence and external adapters. Domain code must not import Fastify, React, Prisma, or environment configuration.

The inventory module owns stock-changing operations. Other modules may request a stock operation through an application command but must not mutate balances directly.

## Module boundaries
- Identity: users, authentication, roles, permissions.
- Catalog: products, SKU, base UOM, conversions, tracking policy.
- Warehouses: physical and virtual inventory locations, warehouse access.
- Inventory: ledger, balances, receipts, issues, adjustments.
- Transfers: dispatch and one-or-more partial receipts.
- Stock counts: count sessions, snapshots, reconciliation.
- Audit: actor, action, resource, timestamp, and relevant before/after metadata.

## Deployment boundary
One organization per deployment for MVP. All business data is organization-owned even though organization switching and cross-tenant SaaS behavior are out of scope. This preserves explicit ownership without prematurely implementing multi-tenancy.
