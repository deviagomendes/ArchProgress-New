import { cache } from "react";

import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

export const getTenantSettings = cache(async (ctx: AppContext) => {
  return prisma.tenant.findFirst({
    where: { id: ctx.tenantId },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      membership: {
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
      invitation: {
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
      },
    },
  });
});
