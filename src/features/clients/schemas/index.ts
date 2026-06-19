import { z } from "zod";

/**
 * Schema for creating a client profile.
 * Requires user email/name to look up or create the User record.
 */
export const createClientSchema = z.object({
  email: z.string().email("E-mail inválido."),
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(300),
  company: z.string().max(300).nullable().optional(),
  phone: z.string().max(20).nullable().optional(),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;

/**
 * Schema for linking a client to a project.
 */
export const linkClientProjectSchema = z.object({
  clientProfileId: z.string().min(1, "Cliente é obrigatório."),
  projectId: z.string().min(1, "Projeto é obrigatório."),
});

export type LinkClientProjectInput = z.infer<typeof linkClientProjectSchema>;

/**
 * Schema for revoking client-project access.
 */
export const revokeClientAccessSchema = z.object({
  accessId: z.string().min(1, "Vínculo é obrigatório."),
});
