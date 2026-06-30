"use server";

import { revalidatePath } from "next/cache";

import type { IssueStatus } from "@prisma/client";

import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { createIssue, deleteIssue, updateIssueStatus } from "../repository/issue-repository";
import { createIssueSchema, updateIssueStatusSchema } from "../schemas";

export type IssueActionResult = {
  error?: Record<string, string[] | undefined>;
  success?: boolean;
};

/**
 * Server Action: Create an issue.
 */
export async function createIssueAction(_prev: IssueActionResult, formData: FormData): Promise<IssueActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const raw = Object.fromEntries(formData.entries());
    const parsed = createIssueSchema.safeParse({
      ...raw,
      // If project/assignedTo are not provided, let zod handle validation
    });

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await createIssue(ctx, parsed.data);
    revalidatePath("/dashboard/issues");
    revalidatePath(`/dashboard/projects/${parsed.data.projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

/**
 * Server Action: Drag and drop status update or manual status update.
 */
export async function updateIssueStatusAction(id: string, status: IssueStatus): Promise<IssueActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const parsed = updateIssueStatusSchema.safeParse({ id, status });

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const issue = await updateIssueStatus(ctx, id, status);
    revalidatePath("/dashboard/issues");
    revalidatePath(`/dashboard/projects/${issue.projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

/**
 * Server Action: Delete an issue.
 */
export async function deleteIssueAction(id: string): Promise<IssueActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    await deleteIssue(ctx, id);
    revalidatePath("/dashboard/issues");
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
