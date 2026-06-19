import type { z } from "zod";

import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";
import type { createProjectSchema } from "@/lib/validations/project-schemas";

/**
 * Project repository — all write operations are tenant-scoped.
 *
 * Every function receives AppContext and filters by tenantId.
 * Never accept tenantId from the frontend.
 */

type CreateProjectInput = z.infer<typeof createProjectSchema>;

export async function createProject(ctx: AppContext, data: CreateProjectInput) {
  const project = await prisma.project.create({
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      tenantId: ctx.tenantId,
      createdBy: ctx.userId,
    },
  });

  return project;
}

export async function updateProject(ctx: AppContext, projectId: string, data: Partial<CreateProjectInput>) {
  const project = await prisma.project.updateMany({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
    },
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    },
  });

  if (project.count === 0) {
    throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
  }

  return prisma.project.findUnique({ where: { id: projectId } });
}

export async function deleteProject(ctx: AppContext, projectId: string) {
  const project = await prisma.project.deleteMany({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
    },
  });

  if (project.count === 0) {
    throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
  }

  return project;
}

export async function addProjectMember(
  ctx: AppContext,
  projectId: string,
  userId: string,
  role: "ADMIN" | "MEMBER" | "VIEWER" = "MEMBER",
) {
  // Verify project belongs to tenant
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId: ctx.tenantId },
  });

  if (!project) {
    throw new Error("Projeto não encontrado.");
  }

  return prisma.projectMember.create({
    data: {
      projectId,
      userId,
      role,
    },
  });
}
