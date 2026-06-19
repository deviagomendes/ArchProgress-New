/**
 * Vercel Blob storage helpers.
 *
 * All file uploads must go through these helpers.
 * Never call @vercel/blob directly from the client or UI components.
 */
import { del, list, type PutBlobResult, put } from "@vercel/blob";

import type { AppContext } from "@/lib/tenant/app-context";

export type FileCategory = "photo" | "document" | "drawing" | "report" | "other";

const ALLOWED_MIME_TYPES: Record<FileCategory, string[]> = {
  photo: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ],
  drawing: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  report: ["application/pdf", "text/csv", "application/vnd.ms-excel"],
  other: ["*/*"],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export interface StorageValidation {
  valid: boolean;
  error?: string;
}

/**
 * Validate a file against allowed MIME types and max size.
 */
export function validateFile(mimeType: string, size: number, category: FileCategory = "document"): StorageValidation {
  const allowed = ALLOWED_MIME_TYPES[category];
  if (!allowed.includes("*/*") && !allowed.includes(mimeType)) {
    return {
      valid: false,
      error: `Tipo de arquivo ${mimeType} não permitido para a categoria ${category}.`,
    };
  }
  if (size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `Arquivo muito grande. Tamanho máximo permitido: ${MAX_FILE_SIZE / 1024 / 1024} MB.`,
    };
  }
  return { valid: true };
}

/**
 * Build a Blob storage path for a tenant-scoped file.
 * Format: tenants/{tenantId}/projects/{projectId}/{category}/{filename}
 *
 * The path is always built server-side — never expose this logic to the UI.
 */
export function buildBlobPath(
  ctx: AppContext,
  projectId: string | undefined,
  category: FileCategory,
  fileName: string,
): string {
  const timestamp = Date.now();
  const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (projectId) {
    return `tenants/${ctx.tenantId}/projects/${projectId}/${category}/${timestamp}-${sanitized}`;
  }
  return `tenants/${ctx.tenantId}/general/${category}/${timestamp}-${sanitized}`;
}

/**
 * Upload a file to Vercel Blob and return the result.
 * The caller is responsible for persisting metadata via FileAsset repository.
 */
export async function uploadFile(
  ctx: AppContext,
  file: File,
  projectId: string | undefined,
  category: FileCategory,
): Promise<PutBlobResult> {
  const validation = validateFile(file.type, file.size, category);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const path = buildBlobPath(ctx, projectId, category, file.name);
  const blob = await put(path, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return blob;
}

/**
 * Delete a file from Vercel Blob by its URL.
 */
export async function deleteFile(blobUrl: string): Promise<void> {
  await del(blobUrl);
}

/**
 * List all blobs under a given prefix (e.g., tenant/project path).
 */
export async function listBlobs(prefix: string) {
  const result = await list({ prefix });
  return result.blobs;
}
