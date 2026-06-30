"use server";

import { revalidatePath } from "next/cache";

import { createClientInvitation } from "@/features/clients/domain/client-invitation-workflow";
import { createClientSchema } from "@/features/clients/schemas";
import { prisma } from "@/lib/db";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type CreateClientResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string; inviteUrl: string };
};

/**
 * Server Action: create a client profile.
 * Requires admin permission.
 */
export async function createClientAction(_prev: CreateClientResult, formData: FormData): Promise<CreateClientResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const parsed = createClientSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const { email, name, company, phone } = parsed.data;

    const result = await createClientInvitation(prisma, ctx, {
      email,
      name,
      company,
      phone,
    });

    revalidatePath("/dashboard/clients");
    return { data: { id: result.client.id, inviteUrl: result.inviteUrl } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
