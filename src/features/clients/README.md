# Clients

Client profile management domain.

## Conventions

- `queries/` — Client-scoped queries
- `repository/` — Data access layer
- `actions/` — Server Actions
- `schemas/` — Zod schemas

Client profiles are linked to tenants. A user can be both a member and a client
in different contexts.
