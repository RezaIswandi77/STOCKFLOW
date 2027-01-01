# STOCKFLOW — Physical data model (Phase 02.2)

Status: owner-approved design baseline (2027-01-01). Prisma contract source is authored; generated artifacts and executable migration remain pending CLI validation.

## 1. Physical conventions
- PostgreSQL 18; UUID primary keys for entity rows. Pure join tables use composite primary keys.
- Quantities use NUMERIC(20,6); UOM conversion factors use NUMERIC(20,10). Never use IEEE-754 floats for inventory.
- Conversion must be exact at six fractional digits. Reject results requiring further precision; never silently round.
- Every ledger line stores input quantity, input UOM code snapshot, conversion-factor snapshot and signed normalized base quantity.
- Timestamps use TIMESTAMPTZ(6); expiry/manufacture dates use DATE.
- Operational history uses ON DELETE RESTRICT. Posted records are immutable through application commands.
- Organization is a deployment boundary, not SaaS tenancy.

## 2. ERD — identity, catalog, storage and inventory
```mermaid
erDiagram
  ORGANIZATIONS ||--o{ USERS : owns
  ORGANIZATIONS ||--o{ ROLES : defines
  USERS ||--o{ USER_ROLES : assigned
  ROLES ||--o{ USER_ROLES : grants
  ROLES ||--o{ ROLE_PERMISSIONS : contains
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : included
  USERS ||--o{ USER_WAREHOUSE_ACCESS : scoped
  WAREHOUSES ||--o{ USER_WAREHOUSE_ACCESS : grants
  ORGANIZATIONS ||--o{ WAREHOUSES : owns
  WAREHOUSES ||--o{ INVENTORY_LOCATIONS : contains
  ORGANIZATIONS ||--o{ PRODUCTS : owns
  ORGANIZATIONS ||--o{ UNITS_OF_MEASURE : defines
  UNITS_OF_MEASURE ||--o{ PRODUCTS : base_unit
  PRODUCTS ||--o{ PRODUCT_UNIT_CONVERSIONS : converts
  UNITS_OF_MEASURE ||--o{ PRODUCT_UNIT_CONVERSIONS : alternate_unit
  PRODUCTS ||--o{ INVENTORY_LOTS : tracks
  PRODUCTS ||--o{ INVENTORY_SERIALS : tracks
  INVENTORY_LOCATIONS ||--o{ INVENTORY_SERIALS : current_location
  PRODUCTS ||--o{ INVENTORY_BALANCES : balance
  INVENTORY_LOCATIONS ||--o{ INVENTORY_BALANCES : balance
  PRODUCTS ||--o{ INVENTORY_LOT_BALANCES : lot_balance
  INVENTORY_LOTS ||--o{ INVENTORY_LOT_BALANCES : lot_balance
  INVENTORY_LOCATIONS ||--o{ INVENTORY_LOT_BALANCES : lot_balance
  INVENTORY_MOVEMENTS ||--o{ INVENTORY_MOVEMENT_LINES : contains
  PRODUCTS ||--o{ INVENTORY_MOVEMENT_LINES : moves
  INVENTORY_LOCATIONS ||--o{ INVENTORY_MOVEMENT_LINES : from_to
  INVENTORY_LOTS ||--o{ INVENTORY_MOVEMENT_LINES : optional_lot
  INVENTORY_MOVEMENT_LINES ||--o{ MOVEMENT_LINE_SERIALS : identifies
  INVENTORY_SERIALS ||--o{ MOVEMENT_LINE_SERIALS : history
```

## 3. ERD — documents and reliability
```mermaid
erDiagram
  ORGANIZATIONS ||--o{ STOCK_TRANSFERS : owns
  WAREHOUSES ||--o{ STOCK_TRANSFERS : source
  WAREHOUSES ||--o{ STOCK_TRANSFERS : destination
  STOCK_TRANSFERS ||--|| INVENTORY_LOCATIONS : transit_location
  STOCK_TRANSFERS ||--o{ STOCK_TRANSFER_LINES : contains
  PRODUCTS ||--o{ STOCK_TRANSFER_LINES : product
  INVENTORY_LOTS ||--o{ STOCK_TRANSFER_LINES : optional_lot
  STOCK_TRANSFERS ||--o{ STOCK_TRANSFER_RECEIPTS : receives
  STOCK_TRANSFER_RECEIPTS ||--o{ STOCK_TRANSFER_RECEIPT_LINES : details
  STOCK_TRANSFER_LINES ||--o{ STOCK_TRANSFER_RECEIPT_LINES : received_against
  ORGANIZATIONS ||--o{ STOCK_RECEIPTS : owns
  WAREHOUSES ||--o{ STOCK_RECEIPTS : destination
  STOCK_RECEIPTS ||--o{ STOCK_RECEIPT_LINES : contains
  ORGANIZATIONS ||--o{ STOCK_ISSUES : owns
  WAREHOUSES ||--o{ STOCK_ISSUES : source
  STOCK_ISSUES ||--o{ STOCK_ISSUE_LINES : contains
  ORGANIZATIONS ||--o{ STOCK_ADJUSTMENTS : owns
  STOCK_ADJUSTMENTS ||--o{ STOCK_ADJUSTMENT_LINES : contains
  ORGANIZATIONS ||--o{ STOCK_COUNTS : owns
  WAREHOUSES ||--o{ STOCK_COUNTS : counts
  STOCK_COUNTS ||--o{ STOCK_COUNT_LINES : contains
  ORGANIZATIONS ||--o{ IDEMPOTENCY_RECORDS : scopes
  ORGANIZATIONS ||--o{ AUDIT_EVENTS : records
  USERS ||--o{ AUDIT_EVENTS : acts
```

## 4. Primary keys and foreign keys
- Entity tables use UUID id primary keys.
- user_roles: (user_id, role_id); role_permissions: (role_id, permission_id); user_warehouse_access: (user_id, warehouse_id); movement_line_serials: (movement_line_id, serial_id).
- Product references one base UOM. ProductUnitConversion references a product and alternate UOM.
- Lot and serial reference their product and organization. Serial optionally references its current inventory location.
- Movement header references organization and actor; movement line references movement, product, location and optional lot.
- Aggregate balance references product and location. Lot balance references product, location and lot.
- Transfer references organization, source and destination warehouses, and a unique transit location. Transfer lines reference product and optional lot; receipt lines reference the receipt and transfer line.
- Receipt, issue, adjustment and count headers reference organization and warehouse. Their lines reference the header, product, and relevant location/lot dimensions.
- Idempotency and audit records reference organization and actor. All operational foreign keys restrict deletion.

## 5. Ledger and tracking dimensions
InventoryMovement is the immutable event header; InventoryMovementLine is the signed stock delta. Internal transfer dispatch creates a negative source line and positive line at the transfer's dedicated IN_TRANSIT location. Receipt creates a negative transit line and positive destination or quarantine line. Each internal movement balances to zero for every product + lot dimension. External receipt/issue uses explicit EXTERNAL boundary locations.

Lot is mandatory for LOT and LOT_AND_SERIAL products. Serial identities are linked through MovementLineSerial. Serial-tracked quantities must be whole numbers and exactly match linked serial count. InventorySerial stores current location/status as a transactionally updated projection; movement-line links preserve history.

Transfer receipt can be partial and repeated. For each transfer line, cumulative accepted + damaged + missing quantity must never exceed dispatched quantity. Damaged/missing quantities require an exception reason and traceable disposition. Each transfer owns exactly one transit location.

## 6. Balance projections
- InventoryBalance: one row per product + location.
- InventoryLotBalance: one row per product + location + lot.
- InventorySerial: one row per organization + serial number.
- Update projections atomically with ledger insertion. Lock affected balances in deterministic product/location/lot/serial order.
- No balance may become negative. Reconciliation compares aggregate balances to ledger sums, lot balances to lot ledger sums, and serial positions to serial history.

## 7. Constraint matrix
| Invariant | Database enforcement | Domain/transaction enforcement |
|---|---|---|
| SKU unique per organization | unique(org, sku) | normalize SKU |
| One base UOM | non-null FK | prevent reinterpretation of posted history |
| Conversion positive | CHECK factor > 0 | exact conversion; reject >6 decimals |
| Lot identity unique | unique(org, product, code) | require lot for lot-tracked products |
| Expiry after manufacture | CHECK expires >= manufactured | expiry policy on issue |
| Serial identity unique | unique(org, serial number) | one current location/status |
| Aggregate balance | unique(product, location), CHECK quantity >= 0 | lock/conditional update |
| Lot balance | unique(product, location, lot), CHECK quantity >= 0 | reconcile to aggregate |
| Transfer warehouses differ | CHECK source <> destination | authorize both warehouses |
| Movement quantity | CHECK input quantity > 0 and factor > 0 | signed base delta, tracking mode |
| Transfer receipt cap | row-level nonnegative CHECKs | serialize on transfer line; cumulative cap |
| Balanced transfer movement | deferred constraint trigger | service also verifies product+lot sums |
| Serial exactness | deferred validation/trigger | linked serial count equals abs(base delta) |
| Ledger immutability | DB trigger/permissions recommended | compensating movement only |
| Cross-organization references | composite FK or trigger where required | scope every command to organization |

## 8. Stock count consistency
Count lines store snapshot quantity and snapshot time. Reconciliation locks the relevant balance and accounts for ledger movements after the snapshot, then posts the difference as a separate COUNT_RECONCILIATION movement. It must not compare physical count against a stale snapshot without accounting for intervening movements.

## 9. Migration boundary
Prisma contract expresses entities, ordinary relations, native column types, primary/unique keys, indexes and delete behavior. Cross-row rules require reviewed PostgreSQL SQL (CHECK constraints, deferred constraint triggers and immutable-ledger guard). They are not considered enforced until migration SQL exists and integration tests pass.

Prisma ORM 8 migration workflow:
```sh
pnpm prisma:contract:emit
pnpm exec prisma migration plan --name init
pnpm exec prisma migration show <generated-migration-directory>
# Review migration.ts, ops.json, migration.json and snapshot.
pnpm prisma:db:migrate
pnpm prisma:db:verify
pnpm exec prisma migration check
```
The planner creates TypeScript migration artifacts, not the Prisma 7 SQL migration layout. Commit contract source, generated contract artifacts, migration directory, snapshot and db ref together.

References:
- https://www.prisma.io/docs/orm/contract-authoring/the-data-contract
- https://www.prisma.io/docs/orm/migrations/generating-a-migration
