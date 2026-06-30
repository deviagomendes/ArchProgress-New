import { assertFileProjectBelongsToTenant } from "@/features/files/domain/file-access-policy";
import { prisma } from "@/lib/db";
import type { FileCategory } from "@/lib/storage";
import type { AppContext } from "@/lib/tenant/app-context";

export interface CreateFileAssetInput {
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  blobUrl: string;
  blobPath: string;
  category?: FileCategory | null;
  visibility?: "INTERNAL" | "CLIENT" | "PUBLIC";
  projectId?: string | null;
}

/**
 * Persist file asset metadata after uploading to Blob storage.
 * Always tenant-scoped and linked to the uploading user.
 */
export async function createFileAsset(ctx: AppContext, input: CreateFileAssetInput) {
  if (input.projectId) {
    const project = await prisma.project.findFirst({
      where: {
        id: input.projectId,
        tenantId: ctx.tenantId,
        ...(ctx.role === "ADMIN"
          ? {}
          : {
              members: {
                some: {
                  userId: ctx.userId,
                  tenantId: ctx.tenantId,
                },
              },
            }),
      },
      select: { id: true, tenantId: true },
    });
    assertFileProjectBelongsToTenant(ctx, project);
  }

  return prisma.fileAsset.create({
    data: {
      fileName: input.fileName,
      originalName: input.originalName,
      mimeType: input.mimeType,
      size: input.size,
      blobUrl: input.blobUrl,
      blobPath: input.blobPath,
      category: input.category ?? null,
      visibility: input.visibility ?? "INTERNAL",
      projectId: input.projectId ?? null,
      tenantId: ctx.tenantId,
      uploadedBy: ctx.userId,
    },
  });
}

/**
 * Delete a file asset record by ID, scoped to the current tenant.
 */
export async function deleteFileAsset(ctx: AppContext, fileId: string) {
  const result = await prisma.fileAsset.deleteMany({
    where: {
      id: fileId,
      tenantId: ctx.tenantId,
    },
  });

  if (result.count === 0) {
    throw new Error("Arquivo não encontrado ou não pertence ao seu escritório.");
  }

  return result;
}
