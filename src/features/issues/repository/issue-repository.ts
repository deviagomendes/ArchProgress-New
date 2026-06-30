import type { IssueStatus } from "@prisma/client";

import { resolvedAtForIssueStatus } from "@/features/issues/domain/issue-workflow";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

import type { CreateIssueInput } from "../schemas";

const OPEN_BLOCKING_STATUSES: IssueStatus[] = ["OPEN", "IN_PROGRESS"];

function accessibleProjectWhere(ctx: AppContext, projectId: string) {
  return {
    id: projectId,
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

function accessibleIssueWhere(ctx: AppContext, issueId: string) {
  return {
    id: issueId,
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

/**
 * Get all issues belonging to the current tenant.
 */
export async function getIssuesForTenant(ctx: AppContext) {
  return prisma.issue.findMany({
    where: {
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

  const issue = await prisma.issue.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      severity: input.severity,
      status: input.status,
      visibility: input.visibility,
      projectId: input.projectId,
      stageId: input.stageId ?? null,
      tenantId: ctx.tenantId,
      createdBy: ctx.userId,
      assignedTo: input.assignedTo ?? null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      blocking: input.blocking,
    },
  });

  if (input.blocking && input.stageId) {
    await prisma.stage.updateMany({
      where: { id: input.stageId, tenantId: ctx.tenantId },
      data: {
        status: "BLOCKED",
        blockReason: "Pendência bloqueante aberta.",
      },
    });
  }

  return issue;
}

/**
 * Update the status of an issue, scoped to the current tenant.
 */
export async function updateIssueStatus(ctx: AppContext, id: string, status: IssueStatus) {
  // First verify ownership/tenant
  const issue = await prisma.issue.findFirst({
    where: accessibleIssueWhere(ctx, id),
  });

  if (!issue) {
    throw new Error("Pendência não encontrada.");
  }

  const updated = await prisma.issue.updateMany({
    where: accessibleIssueWhere(ctx, id),
    data: {
      status,
      resolvedAt: resolvedAtForIssueStatus(status),
    },
  });

  if (updated.count === 0) {
    throw new Error("Pendência não encontrada.");
  }

  const updatedIssue = await prisma.issue.findFirst({
    where: { id, tenantId: ctx.tenantId },
  });

  if (!updatedIssue) {
    throw new Error("Pendência não encontrada.");
  }

  if (issue.blocking && issue.stageId && !OPEN_BLOCKING_STATUSES.includes(status)) {
    const remainingBlockingIssues = await prisma.issue.count({
      where: {
        tenantId: ctx.tenantId,
        stageId: issue.stageId,
        blocking: true,
        status: { in: OPEN_BLOCKING_STATUSES },
      },
    });

    if (remainingBlockingIssues === 0) {
      await prisma.stage.updateMany({
        where: {
          id: issue.stageId,
          tenantId: ctx.tenantId,
          status: "BLOCKED",
        },
        data: {
          status: "IN_PROGRESS",
          blockReason: null,
        },
      });
    }
  }

  return updatedIssue;
}

/**
 * Delete an issue, scoped to the current tenant.
 */
export async function deleteIssue(ctx: AppContext, id: string) {
  const result = await prisma.issue.deleteMany({
    where: accessibleIssueWhere(ctx, id),
  });

  if (result.count === 0) {
    throw new Error("Pendência não encontrada ou não pertence a este escritório.");
  }

  return result;
}
