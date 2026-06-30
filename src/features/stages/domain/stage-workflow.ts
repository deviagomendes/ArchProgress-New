import type { StageStatus } from "@/features/stages/types";

export type StageUpdate = {
  status: StageStatus;
  progress: number;
  blockReason?: string | null;
  hasOpenBlockingIssue?: boolean;
};

export type StageChecklistProgress = {
  total: number;
  checked: number;
};

export function assertValidStageUpdate(update: StageUpdate): void {
  if (!Number.isInteger(update.progress) || update.progress < 0 || update.progress > 100) {
    throw new Error("Progresso da etapa deve ser um número inteiro entre 0 e 100.");
  }

  if (update.status === "COMPLETED" && update.progress !== 100) {
    throw new Error("Etapa concluída deve ter progresso de 100%.");
  }

  const hasBlockReason = Boolean(update.blockReason?.trim());
  if (update.status === "BLOCKED" && !hasBlockReason && !update.hasOpenBlockingIssue) {
    throw new Error("Etapa bloqueada exige motivo de bloqueio ou pendência bloqueante aberta.");
  }
}

export function deriveStageStatusFromProgress(progress: number, currentStatus: StageStatus): StageStatus {
  if (currentStatus === "BLOCKED") return "BLOCKED";
  if (progress === 100) return "COMPLETED";
  if (progress > 0) return "IN_PROGRESS";
  return "NOT_STARTED";
}

export function progressFromChecklist({ total, checked }: StageChecklistProgress): number {
  if (total === 0) return 0;
  return Math.round((checked / total) * 100);
}

export function canManuallyUnblockStage(hasOpenBlockingIssue: boolean): boolean {
  return !hasOpenBlockingIssue;
}
