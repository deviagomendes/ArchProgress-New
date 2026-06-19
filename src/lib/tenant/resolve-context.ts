import { headers } from "next/headers";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

import type { AppContext } from "./app-context";

/**
 * Resolve the internal AppContext from the current request session.
 *
 * Looks up the user's active Membership to determine tenantId and role.
 * Throws if the user is not authenticated or has no active membership.
 *
 * This is the ONLY way to obtain an AppContext for internal (admin) routes.
 */
export async function resolveInternalContext(): Promise<AppContext> {
  const hdrs = await headers();
  const session = await getSession(hdrs);

  if (!session?.user) {
    throw new Error("Usuário não autenticado.");
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: session.user.id,
      active: true,
    },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    throw new Error("Nenhum vínculo ativo com um escritório encontrado.");
  }

  return {
    userId: session.user.id,
    tenantId: membership.tenantId,
    role: membership.role as AppContext["role"],
    membershipId: membership.id,
    clientProfileId: null,
  };
}

/**
 * Resolve the portal (client) AppContext from the current request session.
 *
 * Looks up the user's active ClientProfile to determine tenantId.
 * Throws if the user is not authenticated or has no active client profile.
 */
export async function resolvePortalContext(): Promise<AppContext> {
  const hdrs = await headers();
  const session = await getSession(hdrs);

  if (!session?.user) {
    throw new Error("Usuário não autenticado.");
  }

  const clientProfile = await prisma.clientProfile.findFirst({
    where: {
      userId: session.user.id,
      status: "ACTIVE",
    },
  });

  if (!clientProfile) {
    throw new Error("Nenhum perfil de cliente ativo encontrado.");
  }

  return {
    userId: session.user.id,
    tenantId: clientProfile.tenantId,
    role: "VIEWER",
    membershipId: null,
    clientProfileId: clientProfile.id,
  };
}
