import { cache } from "react";

import type { ProjectDetailDTO, ProjectListItemDTO } from "@/features/projects/types";
import type { StageStatus } from "@/features/stages/types";
import { prisma } from "@/lib/db";
import { projectProgress } from "@/lib/progress";
import type { AppContext } from "@/lib/tenant/app-context";

type ProjectListRecord = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  address: string | null;
  createdAt: Date;
  stages: { status: StageStatus }[];
  clientAccess: { id: string }[];
};

type ProjectDetailRecord = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  address: string | null;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
  stages: {
    id: string;
    name: string;
    description: string | null;
    order: number;
    status: StageStatus;
    startDate: Date | null;
    endDate: Date | null;
    checklistItems: {
      id: string;
      label: string;
      checked: boolean;
      order: number;
    }[];
  }[];
  clientAccess: {
    id: string;
    clientProfileId: string;
    clientProfile: {
      company: string | null;
      user: { id: string; name: string | null; email: string };
    };
  }[];
};

/**
 * Get all projects for the current tenant, with progress and counts.
 */
export const getProjects = cache(async (ctx: AppContext): Promise<ProjectListItemDTO[]> => {
  const projects = await prisma.project.findMany({
    where: { tenantId: ctx.tenantId },
    orderBy: { createdAt: "desc" },
    include: {
      stages: { select: { status: true } },
      clientAccess: { select: { id: true } },
    },
  });

  return (projects as ProjectListRecord[]).map((p) => {
    const stageStatuses = p.stages.map((s) => s.status);
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      status: p.status,
      address: p.address,
      progress: projectProgress(stageStatuses),
      stageCount: p.stages.length,
      clientCount: p.clientAccess.length,
      createdAt: p.createdAt.toISOString(),
    };
  });
});

/**
 * Get a single project by ID with full detail, scoped to the current tenant.
 */
export const getProjectById = cache(async (ctx: AppContext, projectId: string): Promise<ProjectDetailDTO | null> => {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
    },
    include: {
      stages: {
        orderBy: { order: "asc" },
        include: {
          checklistItems: {
            orderBy: { order: "asc" },
          },
        },
      },
      clientAccess: {
        include: {
          clientProfile: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
      },
    },
  });

  if (!project) return null;

  const typedProject = project as unknown as ProjectDetailRecord;
  const stageStatuses = typedProject.stages.map((s) => s.status);

  return {
    id: typedProject.id,
    name: typedProject.name,
    description: typedProject.description,
    status: typedProject.status,
    address: typedProject.address,
    startDate: typedProject.startDate?.toISOString() ?? null,
    endDate: typedProject.endDate?.toISOString() ?? null,
    progress: projectProgress(stageStatuses),
    stages: typedProject.stages.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      order: s.order,
      status: s.status,
      startDate: s.startDate?.toISOString() ?? null,
      endDate: s.endDate?.toISOString() ?? null,
      checklistItems: s.checklistItems.map((c) => ({
        id: c.id,
        label: c.label,
        checked: c.checked,
        order: c.order,
      })),
    })),
    linkedClients: typedProject.clientAccess.map((ca) => ({
      id: ca.id,
      clientProfileId: ca.clientProfileId,
      clientName: ca.clientProfile.user.name ?? ca.clientProfile.user.email,
      clientEmail: ca.clientProfile.user.email,
      company: ca.clientProfile.company,
    })),
    createdAt: typedProject.createdAt.toISOString(),
  };
});
