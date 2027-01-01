# ADR-004: Concurrency and idempotency

- Status: Accepted as baseline; exact implementation to be validated
- Date: 2027-01-01

## Decision
Use PostgreSQL READ COMMITTED with explicit row-level locking or conditional updates for stock availability, deterministic lock ordering for multi-row operations, and idempotency records committed atomically with each posting command.

## Rationale
The inventory domain must prevent negative stock and duplicate posting under concurrent requests and client retries.

## Consequences
Integration tests must use real PostgreSQL. Lock scope, duplicate in-progress request behavior, and retry rules must be implemented and verified before stock workflows are considered complete.
