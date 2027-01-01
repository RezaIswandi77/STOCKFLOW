# STOCKFLOW — Catalog service (Phase 03.1)

Status: domain service, command contract and transactional PostgreSQL adapter implemented; authenticated HTTP exposure remains pending.

## Scope

The first application service owns:
- organization-scoped unit-of-measure creation;
- product creation with one base UOM;
- alternate UOM conversion factors expressed as decimal strings;
- SKU normalization and organization-scoped uniqueness checks;
- tracking policy selection: NONE, LOT, SERIAL or LOT_AND_SERIAL.

## Domain decisions

1. SKU and UOM codes are trimmed and normalized to uppercase at the command boundary.
2. A product has exactly one base UOM. Its base conversion is implicit at factor 1 and cannot be repeated in the alternate conversion list.
3. Alternate UOM conversion factors are strings, not JavaScript numbers. The accepted range matches NUMERIC(20,10): at most 10 integer and 10 fractional digits, strictly positive.
4. Conversion factors are stored as supplied. Conversion arithmetic and six-decimal base-quantity rounding/rejection belong to the inventory movement boundary, not catalog creation.
5. All UOM references must resolve within the command's organization.
6. Product plus its conversion rows must be committed atomically by the persistence adapter.
7. Preflight uniqueness checks improve error messages but are not concurrency protection. PostgreSQL unique constraints remain authoritative; the adapter must translate unique violations into domain conflicts.
8. Tracking policy is stored on Product and is enforced again by inventory movement/lot/serial workflows. Catalog validation alone does not guarantee stock integrity.

## Architecture

The contracts package defines validated command shapes. CatalogService applies domain rules through the CatalogRepository port. PgCatalogRepository implements the port and owns parameterized SQL, product-plus-conversion transactions and database-error translation. HTTP handlers must obtain organization scope from authenticated server-side identity; they must not trust an organization ID supplied by an unauthenticated request body.

## Deliberate non-goals

- No stock quantity or balance mutation.
- No lot or serial creation in this service.
- No conversion arithmetic using floating-point values.
- No public catalog endpoints until authentication and organization scoping are available.
- No direct writes to the inventory ledger.

## Verification

The service tests cover normalization, duplicate UOM codes, decimal conversion shape, base/alternate UOM rules, organization isolation, tracking policy and SKU uniqueness. CI runs contract build, API typecheck and the service tests alongside the existing PostgreSQL contract suite.