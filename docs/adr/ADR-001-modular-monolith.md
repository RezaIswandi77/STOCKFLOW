# ADR-001: Modular monolith

- Status: Accepted
- Date: 2027-01-01

## Context
STOCKFLOW is an MVP/portfolio system with tightly related inventory transactions and a small expected engineering team. Splitting stock operations across network services would introduce distributed transaction and operational complexity before it is needed.

## Decision
Use a modular monolith with explicit domain/application/infrastructure boundaries. Inventory owns stock-changing rules and projections.

## Consequences
Positive: one transactional database boundary, simpler deployment, local development and integration tests, clear module ownership. Negative: module boundaries require discipline; a monolith can become coupled if modules access each other's tables or internals directly.

Revisit only when measurable scaling, ownership, or deployment needs justify extraction.
