# Transaction integrity and concurrency

## Atomic stock command
Every stock-changing command runs inside one PostgreSQL transaction:
1. Idempotency claim/lookup.
2. Document lifecycle validation.
3. Authorization scope validation.
4. Locking or conditional updates for every affected balance in deterministic order.
5. Domain invariant checks.
6. Ledger header/lines insertion.
7. Aggregate and tracking-detail projection updates.
8. Document status transition.
9. Idempotency result persistence and audit event.

If any step fails, the transaction rolls back completely.

## Concurrency baseline
Start with PostgreSQL READ COMMITTED and explicit row-level locking for balance rows. Lock rows in deterministic order (for example product ID, then location ID, then tracking dimension) to reduce deadlocks. A conditional UPDATE with a sufficient-stock predicate is an alternative for simple issue operations, but check the affected-row count.

Do not rely on an application-side read followed by an unguarded write. A Prisma transaction wrapper alone does not prevent lost updates.

Use SERIALIZABLE only when a specific invariant cannot be safely implemented with chosen locks/constraints and after measuring retry behavior.

## Multi-row commands
Dispatch and receipt can affect source, in-transit, destination, lot, and serial records. Acquire relevant locks in stable order. Enforce cumulative transfer receipt quantity under a lock on the transfer/document row or another proven serialization point.

## Idempotency
Every posting/dispatch/receipt command accepts an idempotency key. Scope it to actor or client and command endpoint. Store a canonical request hash and final response reference. Reuse of a key with a different payload is a conflict. A retry with the same key and payload returns the original result and creates no new ledger lines.

The idempotency record and stock changes commit atomically. Define concurrent duplicate-request behavior before implementation.

## Immutability and correction
Posted ledger lines are append-only from application behavior. Corrections use reversing/corrective movements linked to the original transaction; they never edit or delete posted history.

## Required integration tests
Concurrent issues; concurrent partial receipts exceeding dispatch quantity; failure after projection update; duplicate idempotency keys; lot/serial transfer with partial receipt; and deadlock/retry behavior for operations touching multiple balances.
