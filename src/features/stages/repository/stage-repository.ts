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

  return prisma.stage.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      order: data.order,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      projectId,
      tenantId: ctx.tenantId,
    },
  });
}

export async function updateStageStatus(ctx: AppContext, stageId: string, data: UpdateStageStatusInput) {
  // Verify stage belongs to tenant via project
  const stage = await prisma.stage.findUnique({
    where: { id: stageId },
    include: { project: { select: { tenantId: true } } },
  });

  if (!stage || stage.project.tenantId !== ctx.tenantId) {
    throw new Error("Etapa não encontrada.");
  }

  return prisma.stage.update({
    where: { id: stageId },
    data: {
      status: data.status,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    },
  });
}

/**
 * Recalculate status of a stage based on its checklist items.
 */
export async function recalculateStageStatus(stageId: string) {
  const stage = await prisma.stage.findUnique({
    where: { id: stageId },
    include: { checklistItems: true },
  });

  if (!stage) return;

  const total = stage.checklistItems.length;
  const completed = stage.checklistItems.filter((item) => item.checked).length;

  let newStatus = stage.status;
  if (total > 0) {
    if (completed === total) {
      newStatus = "COMPLETED";
    } else if (completed > 0) {
      // If it was blocked, we keep it blocked or shift it to in_progress depending on preference
      if (stage.status !== "BLOCKED") {
        newStatus = "IN_PROGRESS";
      }
    } else {
      if (stage.status !== "BLOCKED") {
        newStatus = "NOT_STARTED";
      }
    }
  }

  await prisma.stage.update({
    where: { id: stageId },
    data: {
      status: newStatus,
    },
  });
}

/**
 * Add a checklist item to a stage.
 */
export async function createChecklistItem(ctx: AppContext, data: { stageId: string; label: string; order: number }) {
  // Verify stage belongs to tenant
  const stage = await prisma.stage.findFirst({
    where: {
      id: data.stageId,
      tenantId: ctx.tenantId,
    },
  });

  if (!stage) {
    throw new Error("Etapa não encontrada neste escritório.");
  }

  const item = await prisma.stageChecklistItem.create({
    data: {
      label: data.label,
      order: data.order,
      stageId: data.stageId,
    },
  });

  await recalculateStageStatus(data.stageId);
  return item;
}

/**
 * Toggle checked status of a checklist item.
 */
export async function toggleChecklistItem(ctx: AppContext, id: string, checked: boolean) {
  // Verify checklist item belongs to tenant stage
  const item = await prisma.stageChecklistItem.findUnique({
    where: { id },
    include: {
      stage: {
        select: {
          tenantId: true,
          id: true,
        },
      },
    },
  });

  if (!item || item.stage.tenantId !== ctx.tenantId) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  const updated = await prisma.stageChecklistItem.update({
    where: { id },
    data: { checked },
  });

  await recalculateStageStatus(item.stage.id);
  return updated;
}

/**
 * Delete a checklist item.
 */
export async function deleteChecklistItem(ctx: AppContext, id: string) {
  // Verify checklist item belongs to tenant stage
  const item = await prisma.stageChecklistItem.findUnique({
    where: { id },
    include: {
      stage: {
        select: {
          tenantId: true,
          id: true,
        },
      },
    },
  });

  if (!item || item.stage.tenantId !== ctx.tenantId) {
    throw new Error("Item de checklist não encontrado neste escritório.");
  }

  const deleted = await prisma.stageChecklistItem.delete({
    where: { id },
  });

  await recalculateStageStatus(item.stage.id);
  return deleted;
}
