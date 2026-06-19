"use server";

import { revalidatePath } from "next/cache";

import { createClientRecord } from "@/features/clients/repository";
import { createClientSchema } from "@/features/clients/schemas";
import { prisma } from "@/lib/db";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type CreateClientResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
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

    // Find or create the User record
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: { email, name },
      });
    }

    // Check if client profile already exists in this tenant
    const existing = await prisma.clientProfile.findFirst({
      where: { userId: user.id, tenantId: ctx.tenantId },
    });

    if (existing) {
      return { error: { email: ["Este usuário já é cliente deste escritório."] } };
    }

    const client = await createClientRecord(ctx, {
      userId: user.id,
      company: company ?? undefined,
      phone: phone ?? undefined,
    });

    revalidatePath("/dashboard/clients");
    return { data: { id: client.id } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
