# API contract baseline

All endpoints are versioned under `/api/v1`. The API is command-oriented for state transitions; clients cannot directly write inventory balances.

## Initial resource groups
- `/auth`
- `/products`
- `/units-of-measure`
- `/warehouses`
- `/inventory/balances`
- `/inventory/ledger`
- `/stock-receipts`
- `/stock-issues`
- `/stock-transfers`
- `/stock-adjustments`
- `/stock-counts`

## State-changing commands
Examples:
- `POST /stock-receipts/{id}/post`
- `POST /stock-issues/{id}/post`
- `POST /stock-transfers/{id}/dispatch`
- `POST /stock-transfers/{id}/receipts`
- `POST /stock-adjustments/{id}/post`
- `POST /stock-counts/{id}/finalize`

Posting commands require an Idempotency-Key header. Exact schemas, pagination, filtering, error codes, and status codes must be specified before implementing each module.

## Response envelope
Success:
```json
{ "data": {}, "meta": { "requestId": "..." } }
```

Error:
```json
{
  "error": { "code": "INSUFFICIENT_STOCK", "message": "Insufficient available stock.", "details": {} },
  "meta": { "requestId": "..." }
}
```

Error codes are stable machine-readable identifiers. Client behavior must not depend on parsing human-readable messages.

## Contract rules
- Validate all input at the API boundary.
- Return only fields the caller is authorized to see.
- Use explicit command endpoints for lifecycle transitions.
- Never expose ORM models directly as public API response contracts.
- Document each endpoint in OpenAPI as it is implemented.
