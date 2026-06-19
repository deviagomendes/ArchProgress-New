"use server";

import { revalidatePath } from "next/cache";

import { revokeClientAccess } from "@/features/clients/repository";
import { revokeClientAccessSchema } from "@/features/clients/schemas";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type RevokeAccessResult = {
  error?: Record<string, string[] | undefined>;
  data?: { success: boolean };
};

/**
 * Server Action: revoke/delete a client-project access link.
 * Requires admin permission.
 */
export async function revokeClientAccessAction(
  _prev: RevokeAccessResult,
  formData: FormData,
): Promise<RevokeAccessResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const parsed = revokeClientAccessSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await revokeClientAccess(ctx, parsed.data.accessId);
    revalidatePath("/dashboard/projects");
    return { data: { success: true } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
