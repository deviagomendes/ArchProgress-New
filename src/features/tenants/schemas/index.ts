import { z } from "zod";

export const updateTenantSettingsSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres.").max(300),
  slug: z
    .string()
    .min(2, "Slug deve ter no mínimo 2 caracteres.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens."),
  logo: z.string().url("URL inválida.").nullable().optional().or(z.literal("")),
});
