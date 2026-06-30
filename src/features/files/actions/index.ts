"use server";

import { revalidatePath } from "next/cache";

import { getFileById } from "@/features/files/queries";
import { createFileAsset, deleteFileAsset } from "@/features/files/repository";
import { logAuditEvent } from "@/lib/audit";
import { requireInternal } from "@/lib/permissions";
import { deleteFile, type FileCategory, uploadFile } from "@/lib/storage";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

export type FileActionResult = {
  error?: Record<string, string[] | undefined>;
  success?: boolean;
};

const FILE_CATEGORIES = new Set<FileCategory>(["photo", "document", "drawing", "report", "other"]);
const VISIBILITIES = new Set(["INTERNAL", "CLIENT", "PUBLIC"]);

function parseCategory(value: FormDataEntryValue | null): FileCategory {
  return typeof value === "string" && FILE_CATEGORIES.has(value as FileCategory) ? (value as FileCategory) : "document";
}

function parseVisibility(value: FormDataEntryValue | null): "INTERNAL" | "CLIENT" | "PUBLIC" {
  return typeof value === "string" && VISIBILITIES.has(value)
    ? (value as "INTERNAL" | "CLIENT" | "PUBLIC")
    : "INTERNAL";
}

export async function uploadProjectFileAction(_prev: FileActionResult, formData: FormData): Promise<FileActionResult> {
  const projectId = String(formData.get("projectId") ?? "");
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { error: { file: ["Selecione um arquivo para enviar."] } };
    }

    const category = parseCategory(formData.get("category"));
    const visibility = parseVisibility(formData.get("visibility"));
    const blob = await uploadFile(ctx, file, projectId, category);

    const asset = await createFileAsset(ctx, {
      fileName: blob.url.split("/").pop() ?? file.name,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      blobUrl: blob.url,
      blobPath: blob.pathname,
      category,
      visibility,
      projectId,
    });

    await logAuditEvent(ctx, {
      action: "file.uploaded",
      entity: "FileAsset",
      entityId: asset.id,
      metadata: { projectId, visibility, category, originalName: file.name },
    });

    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

export async function deleteProjectFileAction(_prev: FileActionResult, formData: FormData): Promise<FileActionResult> {
  const projectId = String(formData.get("projectId") ?? "");
  const fileId = String(formData.get("fileId") ?? "");

  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);

    const asset = await getFileById(ctx, fileId);
    if (!asset || asset.projectId !== projectId) {
      return { error: { _form: ["Arquivo não encontrado neste projeto."] } };
    }

    await deleteFile(asset.blobUrl);
    await deleteFileAsset(ctx, fileId);

    await logAuditEvent(ctx, {
      action: "file.deleted",
      entity: "FileAsset",
      entityId: fileId,
      metadata: { projectId, originalName: asset.originalName },
    });

    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}
