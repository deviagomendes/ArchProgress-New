"use server";

import { revalidatePath } from "next/cache";

import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { createChecklistItem, deleteChecklistItem, toggleChecklistItem } from "../repository";
import { createChecklistItemSchema, toggleChecklistItemSchema } from "../schemas";

export type ChecklistActionResult = {
  error?: Record<string, string[] | undefined>;
  success?: boolean;
};

/**
 * Server Action: Create checklist item.
 */
export async function createChecklistItemAction(
  projectId: string,
  _prev: ChecklistActionResult,
  formData: FormData,
): Promise<ChecklistActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const raw = Object.fromEntries(formData.entries());
    const parsed = createChecklistItemSchema.safeParse(raw);

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await createChecklistItem(ctx, parsed.data);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

/**
 * Server Action: Toggle checklist item checked/unchecked.
 */
export async function toggleChecklistItemAction(
  projectId: string,
  id: string,
  checked: boolean,
): Promise<ChecklistActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const parsed = toggleChecklistItemSchema.safeParse({ id, checked });
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await toggleChecklistItem(ctx, id, checked);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

/**
 * Server Action: Delete checklist item.
 */
export async function deleteChecklistItemAction(projectId: string, id: string): Promise<ChecklistActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    await deleteChecklistItem(ctx, id);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
