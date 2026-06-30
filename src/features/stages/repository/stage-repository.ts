import {
  assertValidStageUpdate,
  deriveStageStatusFromProgress,
  progressFromChecklist,
} from "@/features/stages/domain/stage-workflow";
import type { CreateStageInput, UpdateStageStatusInput } from "@/features/stages/schemas";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

/**
 * Stage repository — all operations scoped by tenant and project.
 */

export async function createStage(ctx: AppContext, projectId: string, data: CreateStageInput) {
  // Verify project belongs to tenant
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId: ctx.tenantId },
  });

  if (!project) {
    throw new Error("Projeto não encontrado neste escritório.");
  }

  const progress = data.progress ?? 0;
  const status = deriveStageStatusFromProgress(progress, "NOT_STARTED");

  return prisma.stage.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      order: data.order,
      status,
      progress,
      blockReason: data.blockReason ?? null,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      projectId,
      tenantId: ctx.tenantId,
    },
  });
}

function accessibleStageWhere(ctx: AppContext, stageId: string) {
  return {
    id: stageId,
    tenantId: ctx.tenantId,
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
  };
}

function accessibleChecklistItemWhere(ctx: AppContext, itemId: string) {
  return {
    id: itemId,
    tenantId: ctx.tenantId,
    ...(ctx.role === "ADMIN"
      ? {}
      : {
          stage: {
            project: {
              members: {
                some: {
                  userId: ctx.userId,
                  tenantId: ctx.tenantId,
                },
              },
            },
          },
        }),
  };
}

export async function updateStageStatus(ctx: AppContext, stageId: string, data: UpdateStageStatusInput) {
  const stage = await prisma.stage.findFirst({
    where: accessibleStageWhere(ctx, stageId),
    include: {
      issues: {
        where: {
          blocking: true,
          status: { notIn: ["RESOLVED", "CANCELLED"] },
        },
        select: { id: true },
      },
    },
  });

  if (!stage) {
    throw new Error("Etapa não encontrada.");
  }

  const progress = data.progress ?? stage.progress;
  const blockReason = data.blockReason ?? stage.blockReason;
  assertValidStageUpdate({
    status: data.status,
    progress,
    blockReason,
    hasOpenBlockingIssue: stage.issues.length > 0,
  });

  const updated = await prisma.stage.updateMany({
    where: accessibleStageWhere(ctx, stageId),
    data: {
      status: data.status,
      progress,
      blockReason: data.status === "BLOCKED" ? (blockReason ?? null) : null,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    },
  });

  if (updated.count === 0) {
    throw new Error("Etapa não encontrada.");
  }

  const nextStage = await prisma.stage.findFirst({
    where: { id: stageId, tenantId: ctx.tenantId },
  });

  if (!nextStage) {
    throw new Error("Etapa não encontrada.");
  }

  return nextStage;
}

/**
 * Recalculate status of a stage based on its checklist items.
 */
export async function recalculateStageStatus(ctx: AppContext, stageId: string) {
  const stage = await prisma.stage.findFirst({
    where: { id: stageId, tenantId: ctx.tenantId },
    include: {
      checklistItems: true,
      issues: {
        where: {
          blocking: true,
          status: { notIn: ["RESOLVED", "CANCELLED"] },
        },
        select: { id: true },
      },
    },
  });

  if (!stage) return;

  const total = stage.checklistItems.length;
  const completed = stage.checklistItems.filter((item) => item.checked).length;
  const progress = progressFromChecklist({ total, checked: completed });
  const hasOpenBlockingIssue = stage.issues.length > 0;

  const newStatus = hasOpenBlockingIssue ? "BLOCKED" : deriveStageStatusFromProgress(progress, stage.status);

  await prisma.stage.updateMany({
    where: { id: stageId, tenantId: ctx.tenantId },
    data: {
      status: newStatus,
      progress,
    },
  });
}

/**
 * Add a checklist item to a stage.
 */
export async function createChecklistItem(ctx: AppContext, data: { stageId: string; label: string; order: number }) {
  // Verify stage belongs to tenant
  const stage = await prisma.stage.findFirst({
    where: accessibleStageWhere(ctx, data.stageId),
  });

  if (!stage) {
    throw new Error("Etapa não encontrada neste escritório.");
  }

  const item = await prisma.stageChecklistItem.create({
    data: {
      label: data.label,
      order: data.order,
      stageId: data.stageId,
      tenantId: ctx.tenantId,
    },
  });

  await recalculateStageStatus(ctx, data.stageId);
  return item;
}

/**
 * Toggle checked status of a checklist item.
 */
export async function toggleChecklistItem(ctx: AppContext, id: string, checked: boolean) {
  // Verify checklist item belongs to tenant stage
  const item = await prisma.stageChecklistItem.findFirst({
    where: accessibleChecklistItemWhere(ctx, id),
    select: { stageId: true },
  });

  if (!item) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  const result = await prisma.stageChecklistItem.updateMany({
    where: accessibleChecklistItemWhere(ctx, id),
    data: { checked },
  });

  if (result.count === 0) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  await recalculateStageStatus(ctx, item.stageId);
  const updated = await prisma.stageChecklistItem.findFirst({
    where: accessibleChecklistItemWhere(ctx, id),
  });

  if (!updated) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  return updated;
}

/**
 * Delete a checklist item.
 */
export async function deleteChecklistItem(ctx: AppContext, id: string) {
  // Verify checklist item belongs to tenant stage
  const item = await prisma.stageChecklistItem.findFirst({
    where: accessibleChecklistItemWhere(ctx, id),
    select: { stageId: true },
  });

  if (!item) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  const deleted = await prisma.stageChecklistItem.deleteMany({
    where: accessibleChecklistItemWhere(ctx, id),
  });

  await recalculateStageStatus(ctx, item.stageId);
  return deleted;
}
