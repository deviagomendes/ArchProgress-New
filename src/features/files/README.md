# Files

File asset management. Metadata for files stored in Vercel Blob.

## Conventions

- `queries/` — Tenant-scoped queries
- `repository/` — Data access layer (persist metadata)
- `actions/` — Server Actions for upload/delete
- `schemas/` — Zod schemas

Files are validated server-side before storage. For Blob operations, use `lib/storage`.
