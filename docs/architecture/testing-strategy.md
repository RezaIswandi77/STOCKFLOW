# Testing strategy

## Test layers
- Unit: pure domain rules and calculations; no network or database.
- Integration: real PostgreSQL, transaction boundaries, constraints, locks, rollback.
- API: HTTP status/error contract, authentication, authorization, validation.
- E2E: critical user journeys through browser and API.

## Required critical scenarios
1. UOM conversion normalizes input into base units and preserves historical snapshots.
2. Negative stock is rejected under concurrent issue requests.
3. Ledger and balance projections commit or roll back together.
4. Transfer dispatch creates in-transit stock.
5. Multiple partial receipts cannot exceed dispatched quantity.
6. Lot and expiry data remain attached through receipt, dispatch, and receipt.
7. Serial identities cannot be duplicated or occupy two locations.
8. Aggregate and detail balances reconcile.
9. Duplicate idempotency keys do not duplicate movements.
10. Unauthorized users cannot access another warehouse's stock/documents.
11. Stock count finalization handles movements after count start.
12. Reversal/correction preserves the original posted movement.

## Database choice
Use PostgreSQL for integration tests. SQLite or mocks cannot prove PostgreSQL row-locking, transaction isolation, numeric behavior, or constraint semantics. Concurrency tests must execute concurrent transactions against PostgreSQL.

## CI gates
After a lockfile and CI workflow are added, required gates should include frozen dependency install, formatting check, typecheck, unit tests, PostgreSQL integration tests, production builds, and browser E2E for critical journeys. Do not add CI requiring a frozen lockfile until the lockfile is committed.
