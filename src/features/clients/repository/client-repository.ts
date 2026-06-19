import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

/**
 * Client repository — all operations are tenant-scoped.
 */

export async function createClientRecord(
  ctx: AppContext,
  data: { userId: string; company?: string | null; phone?: string | null },
) {
  return prisma.clientProfile.create({
    data: {
      userId: data.userId,
      company: data.company ?? null,
      phone: data.phone ?? null,
      status: "ACTIVE",
      tenantId: ctx.tenantId,
    },
  });
}

export async function linkClientToProject(ctx: AppContext, clientProfileId: string, projectId: string) {
  // Verify both client and project belong to the same tenant
  const [client, project] = await Promise.all([
    prisma.clientProfile.findFirst({
      where: { id: clientProfileId, tenantId: ctx.tenantId },
    }),
    prisma.project.findFirst({
      where: { id: projectId, tenantId: ctx.tenantId },
    }),
  ]);

  if (!client) {
    throw new Error("Cliente não encontrado neste escritório.");
  }
  if (!project) {
    throw new Error("Projeto não encontrado neste escritório.");
  }

  return prisma.clientProjectAccess.create({
    data: {
      clientProfileId,
      projectId,
    },
  });
}

export async function revokeClientAccess(ctx: AppContext, accessId: string) {
  // Verify the access link belongs to a project in this tenant
  const access = await prisma.clientProjectAccess.findUnique({
    where: { id: accessId },
    include: { project: { select: { tenantId: true } } },
  });

  if (!access || access.project.tenantId !== ctx.tenantId) {
    throw new Error("Vínculo não encontrado.");
  }

  await prisma.clientProjectAccess.delete({
    where: { id: accessId },
  });
}
