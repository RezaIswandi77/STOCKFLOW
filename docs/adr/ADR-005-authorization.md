# ADR-005: RBAC with warehouse-scoped access

- Status: Accepted
- Date: 2027-01-01

## Decision
Use role-based permissions combined with explicit user-to-warehouse access. Every protected request is authorized server-side against the authenticated principal, organization ownership, action permission, and relevant warehouse scope.

## Rationale
A role alone cannot prevent an operator assigned to one warehouse from reading or changing another warehouse's inventory.

## Consequences
Authorization checks are part of every use case, and tests must cover cross-warehouse and cross-organization access. Frontend visibility is never treated as authorization.
