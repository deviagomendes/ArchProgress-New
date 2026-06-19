import { cache } from "react";

import type { StageOverviewItemDTO } from "@/features/stages/types";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

type StageWithProject = Awaited<ReturnType<typeof prisma.stage.findMany>>[number];

function toStageOverview(s: StageWithProject & { project: { id: string; name: string } }): StageOverviewItemDTO {
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    status: s.status as StageOverviewItemDTO["status"],
    order: s.order,
    projectId: s.project.id,
    projectName: s.project.name,
    startDate: s.startDate?.toISOString() ?? null,
    endDate: s.endDate?.toISOString() ?? null,
  };
}

/**
 * List stages across all projects for the tenant (overview).
 * Ordered by project name then stage order.
 */
export const getStageOverview = cache(async (ctx: AppContext): Promise<StageOverviewItemDTO[]> => {
  const stages = await prisma.stage.findMany({
    where: { tenantId: ctx.tenantId },
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: [{ project: { name: "asc" } }, { order: "asc" }],
  });

  return stages.map(toStageOverview);
});

/**
 * Get stages for a specific project, scoped by tenant.
 */
export const getProjectStages = cache(async (ctx: AppContext, projectId: string) => {
  return prisma.stage.findMany({
    where: {
      projectId,
      tenantId: ctx.tenantId,
    },
    orderBy: { order: "asc" },
  });
});
