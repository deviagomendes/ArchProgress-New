import { z } from "zod";

export const inviteInternalUserSchema = z.object({
  email: z.string().email("E-mail inválido."),
  role: z.enum(["ADMIN", "MEMBER", "VIEWER"]).default("MEMBER"),
});

export const tokenSchema = z.object({
  token: z.string().min(20, "Token inválido."),
});

export const invitationIdSchema = z.object({
  invitationId: z.string().min(1, "Convite é obrigatório."),
});

export const resendClientInvitationSchema = z.object({
  clientProfileId: z.string().min(1, "Cliente é obrigatório."),
});

export type InviteInternalUserInput = z.infer<typeof inviteInternalUserSchema>;
