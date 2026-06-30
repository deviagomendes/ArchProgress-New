import { cache } from "react";

import type { ClientListItemDTO } from "@/features/clients/types";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

type ClientWithUser = {
  id: string;
  name: string | null;
  email: string;
  userId: string | null;
  tenantId: string;
  status: string;
  company: string | null;
  phone: string | null;
  createdAt: Date;
  user: { id: string; name: string | null; email: string } | null;
  _count: { clientProjectAccesses: number };
};

function toClientListItem(c: ClientWithUser): ClientListItemDTO {
  return {
    id: c.id,
    name: c.name ?? c.user?.name ?? c.email,
    email: c.email,
    company: c.company,
    phone: c.phone,
    status: c.status,
    projectCount: c._count.clientProjectAccesses,
    createdAt: c.createdAt.toISOString(),
  };
}

/**
 * List all client profiles for the active tenant.
 */
export const getClients = cache(async (ctx: AppContext): Promise<ClientListItemDTO[]> => {
  const clients = await prisma.clientProfile.findMany({
    where: { tenantId: ctx.tenantId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { clientProjectAccesses: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return clients.map(toClientListItem);
});

/**
 * Find a client profile by email within the tenant.
 */
export const findClientByEmail = cache(async (ctx: AppContext, email: string) => {
  return prisma.clientProfile.findFirst({
    where: {
      tenantId: ctx.tenantId,
      email: email.toLowerCase().trim(),
    },
    include: { user: true },
  });
});
