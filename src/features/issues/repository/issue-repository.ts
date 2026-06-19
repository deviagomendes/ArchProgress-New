import { IssueStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

import type { CreateIssueInput } from "../schemas";

/**
 * Get all issues belonging to the current tenant.
 */
export async function getIssuesForTenant(ctx: AppContext) {
  return prisma.issue.findMany({
    where: {
      tenantId: ctx.tenantId,
    },
    include: {
      project: {
        select: {
          name: true,
        },
      },
      assignedTo_: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Create a new issue under a project, scoped to the current tenant.
 */
export async function createIssue(ctx: AppContext, input: CreateIssueInput) {
  // Ensure the project belongs to the tenant
  const project = await prisma.project.findFirst({
    where: {
      id: input.projectId,
      tenantId: ctx.tenantId,
    },
  });

  if (!project) {
    throw new Error("Projeto não encontrado ou não pertence a este escritório.");
  }

  return prisma.issue.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      severity: input.severity,
      status: input.status,
      projectId: input.projectId,
      tenantId: ctx.tenantId,
      createdBy: ctx.userId,
      assignedTo: input.assignedTo ?? null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    },
  });
}

/**
 * Update the status of an issue, scoped to the current tenant.
 */
export async function updateIssueStatus(ctx: AppContext, id: string, status: IssueStatus) {
  // First verify ownership/tenant
  const issue = await prisma.issue.findFirst({
    where: {
      id,
      tenantId: ctx.tenantId,
    },
  });

  if (!issue) {
    throw new Error("Pendência não encontrada.");
  }

  return prisma.issue.update({
    where: {
      id,
    },
    data: {
      status,
      resolvedAt: status === IssueStatus.RESOLVED || status === IssueStatus.CLOSED ? new Date() : null,
    },
  });
}

/**
 * Delete an issue, scoped to the current tenant.
 */
export async function deleteIssue(ctx: AppContext, id: string) {
  const result = await prisma.issue.deleteMany({
    where: {
      id,
      tenantId: ctx.tenantId,
    },
  });

  if (result.count === 0) {
    throw new Error("Pendência não encontrada ou não pertence a este escritório.");
  }

  return result;
}
