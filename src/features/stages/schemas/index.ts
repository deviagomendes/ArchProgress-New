import { z } from "zod";

import type { StageStatus } from "@/features/stages/types";

/**
 * Schema for creating a stage in a project.
 */
export const createStageSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(300),
  description: z.string().max(2000).nullable().optional(),
  order: z.coerce.number().int().min(0).default(0),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  blockReason: z.string().max(1000).nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  endDate: z.string().datetime().nullable().optional(),
});

export type CreateStageInput = z.infer<typeof createStageSchema>;

/**
 * Schema for updating stage status.
 */
export const updateStageStatusSchema = z.object({
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "BLOCKED"] satisfies [StageStatus, ...StageStatus[]]),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  blockReason: z.string().max(1000).nullable().optional(),
  // Allow endDate to be set when completing
  endDate: z.string().datetime().nullable().optional(),
});

export type UpdateStageStatusInput = z.infer<typeof updateStageStatusSchema>;

export const createChecklistItemSchema = z.object({
  label: z.string().min(1, "O rótulo é obrigatório.").max(500),
  stageId: z.string().min(1),
  order: z.coerce.number().int().min(0).default(0),
});

export const toggleChecklistItemSchema = z.object({
  id: z.string().min(1),
  checked: z.boolean(),
});

export type CreateChecklistItemInput = z.infer<typeof createChecklistItemSchema>;
export type ToggleChecklistItemInput = z.infer<typeof toggleChecklistItemSchema>;
