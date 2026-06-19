# Portal

Client portal domain. Limited read-only access for client users.

## Conventions

- `queries/` — Client-scoped read queries
- `actions/` — Server Actions (limited to client-allowed operations)

Portal uses `resolvePortalContext()` which resolves via `ClientProfile`.
Internal members cannot access portal routes without an active client profile.
