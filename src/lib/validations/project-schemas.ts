import { z } from "zod";

/**
 * Zod schemas for project-related operations.
 * These are in lib/validations because they are shared across features.
 */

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

export const projectIdSchema = z.object({
  projectId: z.string().min(1),
});
