# Tenants

Tenant (firm/office) management domain.

## Conventions

- `queries/` — Tenant-scoped queries
- `repository/` — Data access layer (writes)
- `actions/` — Server Actions
- `schemas/` — Zod schemas

All queries must filter by `tenantId` from `AppContext`, never from user input.
