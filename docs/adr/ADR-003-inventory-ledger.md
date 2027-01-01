# ADR-003: Append-only ledger with balance projections

- Status: Accepted
- Date: 2027-01-01

## Decision
Store posted inventory movements as immutable history and maintain aggregate/detail balances as transactionally updated projections.

## Rationale
The ledger supports audit and reconciliation. Stored balances avoid repeatedly aggregating all movement history for operational reads.

## Consequences
Every stock operation must update ledger and projections atomically. Reconciliation jobs/tests must detect drift. Corrections are compensating movements, not edits to history.
