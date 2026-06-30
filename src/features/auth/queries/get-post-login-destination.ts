import { cache } from "react";

import { prisma } from "@/lib/db";

export type PostLoginDestination = "/dashboard/projects" | "/portal" | "/unauthorized";

export const getPostLoginDestination = cache(async (userId: string): Promise<PostLoginDestination> => {
  const membership = await prisma.membership.findFirst({
    where: { userId, active: true },
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });

  if (membership) return "/dashboard/projects";

  const clientProfile = await prisma.clientProfile.findFirst({
    where: { userId, status: "ACTIVE" },
    select: { id: true },
  });

  if (clientProfile) return "/portal";

  return "/unauthorized";
});
