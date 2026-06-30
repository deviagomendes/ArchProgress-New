import type { AppContext } from "@/lib/tenant/app-context";

export type ProjectAccessSnapshot = {
  tenantId: string;
  members?: { userId: string }[];
};

export function canReadInternalProject(ctx: AppContext, project: ProjectAccessSnapshot): boolean {
  if (project.tenantId !== ctx.tenantId || !ctx.membershipId) return false;
  if (ctx.role === "ADMIN") return true;
  return project.members?.some((member) => member.userId === ctx.userId) ?? false;
}

export function assertCanReadInternalProject(ctx: AppContext, project: ProjectAccessSnapshot): void {
  if (!canReadInternalProject(ctx, project)) {
    throw new Error("Projeto não encontrado ou acesso negado.");
  }
}
