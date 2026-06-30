import { z } from "zod";

/**
 * Zod schemas for project-related operations.
 * These are in lib/validations because they are shared across features.
 */

const projectTypeEnum = z.enum(["RESIDENTIAL", "COMMERCIAL", "INDUSTRIAL", "RENOVATION", "INTERIOR_DESIGN", "OTHER"]);
const projectStatusEnum = z.enum(["DRAFT", "IN_PROGRESS", "PAUSED", "COMPLETED", "CANCELLED"]);

function parseAddressJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

const addressSchema = z.preprocess(
  parseAddressJson,
  z.object({
    postalCode: z.string().nullable().optional(),
    street: z.string().nullable().optional(),
    number: z.string().nullable().optional(),
    complement: z.string().nullable().optional(),
    neighborhood: z.string().nullable().optional(),
    city: z.string().nullable().optional(),
    state: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    formattedAddress: z.string().nullable().optional(),
    latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
    longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  }),
);

/**
 * Coerce FormData string values into the appropriate types.
 * Empty strings become null for optional fields.
 */
export const createProjectSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(300),
  description: z.string().max(2000).nullable().optional(),
  status: projectStatusEnum.default("DRAFT"),
  code: z.string().nullable().optional(),
  projectType: projectTypeEnum.nullable().optional(),
  estimatedBudget: z.coerce.number().nullable().optional(),
  actualCost: z.coerce.number().nullable().optional(),
  currency: z.string().default("BRL"),
  areaM2: z.coerce.number().nullable().optional(),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  expectedEndDate: z.string().datetime().nullable().optional(),
  actualEndDate: z.string().datetime().nullable().optional(),
  address: addressSchema.nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const projectIdSchema = z.object({
  projectId: z.string().min(1),
});
