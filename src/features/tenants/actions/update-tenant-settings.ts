"use server";

import { revalidatePath } from "next/cache";

import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { updateTenantSettingsSchema } from "../schemas";

export type UpdateTenantSettingsResult = {
  error?: Record<string, string[] | undefined>;
  success?: boolean;
};

export async function updateTenantSettingsAction(
  _prev: UpdateTenantSettingsResult,
  formData: FormData,
): Promise<UpdateTenantSettingsResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const parsed = updateTenantSettingsSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const existingSlug = await prisma.tenant.findFirst({
      where: {
        slug: parsed.data.slug,
        NOT: { id: ctx.tenantId },
      },
      select: { id: true },
    });

    if (existingSlug) {
      return { error: { slug: ["Este slug já está em uso."] } };
    }

    await prisma.tenant.update({
      where: { id: ctx.tenantId },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        logo: parsed.data.logo || null,
      },
    });

    await logAuditEvent(ctx, {
      action: "tenant.updated",
      entity: "Tenant",
      entityId: ctx.tenantId,
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
