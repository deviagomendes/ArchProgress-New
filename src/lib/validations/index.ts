/**
 * Shared validation schemas and helpers.
 *
 * All user-facing input should be validated before use.
 */

import { z } from "zod";

// ── ID / Slug validators ────────────────────

export const idSchema = z.string().min(1, "ID é obrigatório.").max(100);

export const slugSchema = z
  .string()
  .min(2, "Slug deve ter no mínimo 2 caracteres.")
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens.");

// ── Tenant ──────────────────────────────────

export const tenantSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(200),
  slug: slugSchema,
  logo: z.string().url().nullable().optional(),
});

// ── Project ─────────────────────────────────

export const createProjectSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(300),
  description: z.string().max(2000).nullable().optional(),
  address: z.string().max(500).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  endDate: z.string().datetime().nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

// ── File ────────────────────────────────────

export const fileCategorySchema = z.enum(["photo", "document", "drawing", "report", "other"]);

// ── Pagination ──────────────────────────────

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
