import type { AppContext } from "@/lib/tenant/app-context";

export type FileProjectSnapshot = {
  id: string;
  tenantId: string;
};

export function assertFileProjectBelongsToTenant(ctx: AppContext, project: FileProjectSnapshot | null): void {
  if (!project || project.tenantId !== ctx.tenantId) {
    throw new Error("Projeto do arquivo não encontrado neste escritório.");
  }
}
