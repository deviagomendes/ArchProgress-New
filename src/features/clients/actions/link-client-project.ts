"use server";

import { revalidatePath } from "next/cache";

import { linkClientToProject } from "@/features/clients/repository";
import { linkClientProjectSchema } from "@/features/clients/schemas";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type LinkClientResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
};

/**
 * Server Action: link a client to a project.
 * Requires admin permission and same tenant checks.
 */
export async function linkClientToProjectAction(
  _prev: LinkClientResult,
  formData: FormData,
): Promise<LinkClientResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const parsed = linkClientProjectSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const access = await linkClientToProject(ctx, parsed.data.clientProfileId, parsed.data.projectId);
    revalidatePath(`/dashboard/projects/${parsed.data.projectId}`);
    return { data: { id: access.id } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
