# Initial threat model

## Assets
- User credentials and sessions.
- Organization-owned product, warehouse, and inventory data.
- Inventory ledger and operational documents.
- Audit history and idempotency records.
- Database credentials and deployment configuration.

## Trust boundaries
- Browser to API.
- API to PostgreSQL.
- User/role/warehouse scope to organization-owned resources.
- Local development environment to shared or production environments.

## Main threats and controls
| Threat | Required control |
|---|---|
| Cross-warehouse data exposure | Server-side warehouse-scoped authorization on every read/write |
| Cross-organization IDOR | Ownership checks on every resource reference |
| Duplicate stock posting | Atomic idempotency record and unique key |
| Concurrent negative stock | Database transaction and locking/conditional update |
| Tampered quantities | Runtime validation, domain checks, database constraints |
| Credential leakage | Environment variables, ignored local env files, secret rotation |
| Ledger tampering | Append-only behavior, restricted DB permissions, audit |
| Excessive request payload | Size limits, schema validation, rate limits |
| Sensitive data in logs | Structured logging with redaction |

## Security requirements
Deny by default. Never trust client-supplied role or organization scope. Validate input and encode output. Keep secrets out of source control and logs. Use TLS in deployed environments, least-privilege database credentials, and audit security-relevant actions without logging secrets.

This is an initial threat model, not a completed security audit.
