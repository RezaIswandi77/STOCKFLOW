# Relational data model — design baseline

This is a logical/physical design baseline, not an executable database contract yet. Names and key choices must be checked against the final Prisma contract before migration.

## Core entities
- Identity: Organization, User, Role, Permission, UserRole, RolePermission, UserWarehouseAccess.
- Catalog: Product, UnitOfMeasure, ProductUnitConversion, ProductTrackingPolicy.
- Storage/tracking: Warehouse, InventoryLocation (physical or virtual in-transit/external), InventoryLot, InventorySerial.
- Inventory: InventoryBalance, InventoryLotBalance, InventoryMovement, InventoryMovementLine.
- Documents: StockReceipt, StockIssue, StockTransfer, StockTransferReceipt, StockAdjustment, StockCount, StockCountLine.
- Reliability: IdempotencyRecord, AuditEvent.

## Important keys and constraints
- SKU unique within organization.
- Product has exactly one base UOM.
- Conversion factors are positive and scoped to a product and alternate UOM.
- One aggregate balance per product + inventory location.
- Lot identity unique within its product and organization.
- Serial identity unique within organization.
- A serial can be assigned to only one current inventory location.
- Lot-tracked products require a lot on every applicable movement.
- Serial-tracked products require exact serial identities and quantity agreement.
- A transfer's source and destination locations must differ.
- Posted movements and lines are immutable through normal application commands.
- Foreign keys use restrictive delete behavior for referenced operational history.

## Quantity representation
Do not use IEEE-754 floating point for inventory quantities. Use PostgreSQL NUMERIC with explicit precision/scale, to be finalized after reviewing supported UOMs and indivisible units. Store input quantity, input UOM, conversion factor snapshot, and normalized base quantity. A change to product conversion must not reinterpret historical transactions.

## Inventory location and ledger semantics
A ledger line identifies a product, inventory location, signed quantity delta, and optional lot/serial dimensions. Internal transfers are balanced movements between locations:
- Dispatch: source warehouse negative; in-transit location positive.
- Receipt: in-transit negative; destination warehouse positive.

An internal movement group must balance to zero in base UOM for each product and applicable tracking dimension. External receipt/issue uses an explicit external location or documented boundary event.

## Balance projections
Aggregate balance is a stored projection updated in the same transaction as ledger lines. Lot balances are a detail projection for lot-tracked products. Serial records represent individual units and their current location/status; their count must reconcile with aggregate stock for serial-tracked products.

Do not assume a nullable lot/serial pair in one oversized balance table is sufficient. Enforce tracking mode through domain validation and database constraints where practical.

## Decisions requiring detailed design before contract
1. Exact NUMERIC precision and scale, including fractional UOM support and rounding policy.
2. Whether virtual in-transit locations are created per transfer or shared by organization, and how transfer ownership is represented.
3. Exact lot and serial status lifecycle, including damaged, quarantined, lost, and disposed.
4. Whether discrepancy resolution is a dedicated document or a controlled transfer exception workflow.
5. How stock-count snapshots and movements during a count are reconciled.
6. Whether serial location is derived from immutable movement history or maintained as a transactionally updated current-state projection (recommended: projection plus ledger reconciliation).
