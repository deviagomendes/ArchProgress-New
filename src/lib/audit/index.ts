import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

export type AuditEvent = {
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

export async function logAuditEvent(ctx: AppContext, event: AuditEvent) {
  await prisma.auditLog.create({
    data: {
      action: event.action,
      entity: event.entity,
      entityId: event.entityId ?? null,
      metadata: event.metadata ?? undefined,
      tenantId: ctx.tenantId,
      userId: ctx.userId,
    },
  });
}
