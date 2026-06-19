# Projects

Project/obra management domain. Core business entity.

## Conventions

- `queries/` — Tenant-scoped read operations
- `repository/` — Write operations (create, update, delete)
- `actions/` — Server Actions (with session + context validation)
- `schemas/` — Zod schemas for input validation

All repository functions receive `AppContext` and filter by `tenantId`.
Never accept `tenantId` from the frontend.
