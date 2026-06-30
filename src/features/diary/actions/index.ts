"use server";

import { revalidatePath } from "next/cache";

import { requireInternal } from "@/lib/permissions";
import { uploadFile } from "@/lib/storage";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { createDiaryEntry, deleteDiaryEntry } from "../repository/diary-repository";
import { createDiaryEntrySchema } from "../schemas";

export type DiaryEntryActionResult = {
  error?: Record<string, string[] | undefined>;
  success?: boolean;
};

/**
 * Server Action: Create a diary entry with file uploads.
 */
export async function createDiaryEntryAction(
  _prev: DiaryEntryActionResult,
  formData: FormData,
): Promise<DiaryEntryActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const projectId = formData.get("projectId") as string;
    const stageId = formData.get("stageId") as string;
    const visibility = String(formData.get("visibility") ?? "INTERNAL");
    const tag = formData.get("tag") as string;

    const files = formData.getAll("files") as File[];
    const validFiles = files.filter((f) => f.name !== "" && f.size > 0);

    const uploaded = [];
    for (const file of validFiles) {
      const blob = await uploadFile(ctx, file, projectId, "photo");
      uploaded.push({
        fileName: blob.url.split("/").pop() || file.name,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        blobUrl: blob.url,
        blobPath: blob.pathname,
      });
    }

    const parsed = createDiaryEntrySchema.safeParse({
      title,
      content: content || undefined,
      projectId,
      stageId: stageId || undefined,
      visibility: visibility || undefined,
      tag: tag || undefined,
      files: uploaded,
    });

    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await createDiaryEntry(ctx, parsed.data);
    revalidatePath("/dashboard/diary");
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

/**
 * Server Action: Delete a diary entry.
 */
export async function deleteDiaryEntryAction(id: string, projectId?: string): Promise<DiaryEntryActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    await deleteDiaryEntry(ctx, id);
    revalidatePath("/dashboard/diary");
    if (projectId) {
      revalidatePath(`/dashboard/projects/${projectId}`);
    }
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
