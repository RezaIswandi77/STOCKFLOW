# ADR-007: Explicit inventory locations

- Status: Accepted as domain direction
- Date: 2027-01-01

## Decision
Represent physical warehouses and virtual in-transit/external stock boundaries through an InventoryLocation abstraction. Internal transfers are balanced movements between locations.

## Rationale
A dispatched transfer must remain represented as inventory while in transit. A location-based ledger models dispatch and receipt consistently and supports reconciliation.

## Open design detail
Decide whether in-transit locations are per transfer or shared with transfer ownership, and specify lot/serial dimensions and constraints before the physical database contract.
