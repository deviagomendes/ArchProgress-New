import type { StageStatus } from "@/features/stages/types";

export type ProjectStatus = "DRAFT" | "IN_PROGRESS" | "PAUSED" | "COMPLETED" | "CANCELLED";

export type ProjectStageProgress = {
  status: StageStatus;
  progress: number;
};

export function assertCanSetProjectStatus(nextStatus: ProjectStatus, stages: ProjectStageProgress[]): void {
  if (nextStatus !== "COMPLETED") return;

  if (stages.length === 0) {
    throw new Error("Projeto só pode ser concluído quando possui etapas concluídas.");
  }

  const allComplete = stages.every((stage) => stage.status === "COMPLETED" && stage.progress === 100);
  if (!allComplete) {
    throw new Error("Projeto só pode ser concluído quando todas as etapas estiverem 100% concluídas.");
  }
}

export function isPortalVisible(visibility: "INTERNAL" | "CLIENT" | "PUBLIC"): boolean {
  return visibility === "CLIENT";
}
