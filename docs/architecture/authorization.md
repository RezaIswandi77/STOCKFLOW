# Authorization model

## Baseline
Use role-based permissions combined with warehouse-scoped access. A role answers what action a user may perform; warehouse access answers where they may perform it.

Initial roles:
- Administrator: organization configuration and all permitted warehouse operations.
- Warehouse Manager: operational management for assigned warehouses.
- Warehouse Operator: assigned receiving, issuing, counting, and transfer tasks.

## Authorization decision
For each protected operation, verify:
1. Authenticated principal.
2. Required permission for the command.
3. Organization ownership of every referenced resource.
4. Access to source and/or destination warehouse.
5. Document lifecycle and domain preconditions.

Transfer dispatch requires access to the source warehouse. Receipt requires access to the destination warehouse. Access to one side does not automatically grant access to the other.

## Enforcement
Authorization is server-side and deny-by-default. UI visibility is not a security boundary. Do not trust organization, user, role, or warehouse IDs supplied by the browser without resolving them against the authenticated principal.

## Tests
Cover horizontal privilege escalation, cross-organization resource IDs, source-only and destination-only transfer access, inactive users, revoked warehouse access, and role changes between draft creation and posting.
