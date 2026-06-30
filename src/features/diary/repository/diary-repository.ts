import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

import type { CreateDiaryEntryInput } from "../schemas";

function accessibleProjectWhere(ctx: AppContext, projectId?: string) {
  return {
    ...(projectId ? { id: projectId } : {}),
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
  };
}

/**
 * Get diary entries for the tenant, optionally filtered by project.
 */
export async function getDiaryEntries(ctx: AppContext, projectId?: string) {
  return prisma.diaryEntry.findMany({
    where: {
      tenantId: ctx.tenantId,
      ...(projectId ? { projectId } : {}),
      ...(ctx.role === "ADMIN"
        ? {}
        : {
            project: {
              members: {
                some: {
                  userId: ctx.userId,
                  tenantId: ctx.tenantId,
                },
              },
            },
          }),
    },
    include: {
      project: {
        select: {
          name: true,
        },
      },
      createdBy_: {
        select: {
          name: true,
          email: true,
        },
      },
      fileAssets: true,
    },
    orderBy: {
      entryDate: "desc",
    },
  });
}

export async function getDiaryProjectOptions(ctx: AppContext) {
  return prisma.project.findMany({
    where: accessibleProjectWhere(ctx),
    select: {
      id: true,
      name: true,
      stages: {
        select: {
          id: true,
          name: true,
        },
        orderBy: {
          order: "asc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Create a new diary entry, scoped to tenant and user.
 */
export async function createDiaryEntry(ctx: AppContext, input: CreateDiaryEntryInput) {
  // Verify project belongs to tenant
  const project = await prisma.project.findFirst({
    where: accessibleProjectWhere(ctx, input.projectId),
  });

  if (!project) {
    throw new Error("Projeto não encontrado ou não pertence a este escritório.");
  }

  if (input.stageId) {
    const stage = await prisma.stage.findFirst({
      where: {
        id: input.stageId,
        projectId: input.projectId,
        tenantId: ctx.tenantId,
      },
      select: { id: true },
    });

    if (!stage) {
      throw new Error("Etapa não encontrada neste projeto.");
    }
  }

  return prisma.$transaction(async (tx) => {
    const entry = await tx.diaryEntry.create({
      data: {
        title: input.title,
        content: input.content ?? null,
        projectId: input.projectId,
        stageId: input.stageId ?? null,
        tenantId: ctx.tenantId,
        createdBy: ctx.userId,
        visibility: input.visibility,
        tag: input.tag ?? null,
      },
    });

    if (input.files && input.files.length > 0) {
      await tx.fileAsset.createMany({
        data: input.files.map((file) => ({
          fileName: file.fileName,
          originalName: file.originalName,
          mimeType: file.mimeType,
          size: file.size,
          blobUrl: file.blobUrl,
          blobPath: file.blobPath,
          projectId: input.projectId,
          diaryEntryId: entry.id,
          tenantId: ctx.tenantId,
          uploadedBy: ctx.userId,
          visibility: input.visibility, // Match visibilities
        })),
      });
    }

    return entry;
  });
}

/**
 * Delete a diary entry, scoped to the current tenant.
 */
export async function deleteDiaryEntry(ctx: AppContext, id: string) {
  const result = await prisma.diaryEntry.deleteMany({
    where: {
      id,
      tenantId: ctx.tenantId,
    },
  });

  if (result.count === 0) {
    throw new Error("Registro de diário não encontrado ou não pertence ao seu escritório.");
  }

  return result;
}
