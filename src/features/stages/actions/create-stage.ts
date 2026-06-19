"use server";

import { revalidatePath } from "next/cache";

import { createStage } from "@/features/stages/repository";
import { createStageSchema } from "@/features/stages/schemas";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type CreateStageResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
};

/**
 * Server Action: create a stage in an accessible project.
 * Requires admin permission.
 * ProjectId is baked in via a higher-order wrapper in the UI.
 */
export async function createStageAction(
  projectId: string,
  _prev: CreateStageResult,
  formData: FormData,
): Promise<CreateStageResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const raw = Object.fromEntries(formData.entries());
    const parsed = createStageSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const stage = await createStage(ctx, projectId, parsed.data);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { data: { id: stage.id } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
