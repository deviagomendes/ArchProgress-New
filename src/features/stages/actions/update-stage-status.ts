"use server";

import { revalidatePath } from "next/cache";

import { updateStageStatus } from "@/features/stages/repository";
import { updateStageStatusSchema } from "@/features/stages/schemas";
import { prisma } from "@/lib/db";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type UpdateStageStatusResult = {
  error?: Record<string, string[] | undefined>;
  data?: { id: string };
};

/**
 * Server Action: update stage status/progress.
 * Requires MEMBER permission.
 * StageId is baked in via bind in the UI.
 */
export async function updateStageStatusAction(
  stageId: string,
  _prev: UpdateStageStatusResult,
  formData: FormData,
): Promise<UpdateStageStatusResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "MEMBER");

    const raw = Object.fromEntries(formData.entries());
    const parsed = updateStageStatusSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const stage = await updateStageStatus(ctx, stageId, parsed.data);

    // Get projectId for revalidation
    const fullStage = await prisma.stage.findUnique({
      where: { id: stageId },
      select: { projectId: true },
    });

    if (fullStage) {
      revalidatePath(`/dashboard/projects/${fullStage.projectId}`);
    }
    revalidatePath("/dashboard/stages");

    return { data: { id: stage.id } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
