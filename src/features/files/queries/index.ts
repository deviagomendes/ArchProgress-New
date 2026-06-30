import { cache } from "react";

import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

/**
 * Get all file assets for a project, scoped to the current tenant.
 */
export const getProjectFiles = cache(async (ctx: AppContext, projectId: string) => {
  return prisma.fileAsset.findMany({
    where: {
      projectId,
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
    orderBy: { createdAt: "desc" },
    include: {
      uploadedBy_: { select: { id: true, name: true } },
    },
  });
});

/**
 * Get a single file asset by ID, scoped to the current tenant.
 */
export const getFileById = cache(async (ctx: AppContext, fileId: string) => {
  return prisma.fileAsset.findFirst({
    where: {
      id: fileId,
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
  });
});
