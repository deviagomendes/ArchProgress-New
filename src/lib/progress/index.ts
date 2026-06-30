/**
 * Progress calculation utilities.
 *
 * Project progress is derived from explicit stage progress values.
 *
 * Project progress = rounded average of all stages, 0 for no stages.
 */

import type { StageStatus } from "@/features/stages/types";

export type StageProgressInput = {
  status: StageStatus;
  progress: number;
};

/**
 * Calculate the numeric progress value for a single stage status.
 */
export function stageProgress(stage: StageProgressInput): number {
  if (stage.status === "COMPLETED") return 100;
  if (!Number.isFinite(stage.progress)) return 0;
  return Math.max(0, Math.min(100, Math.round(stage.progress)));
}

/**
 * Calculate consolidated project progress from explicit stage progress.
 * Returns 0 for projects with no stages.
 */
export function projectProgress(stages: StageProgressInput[]): number {
  if (stages.length === 0) return 0;
  const total = stages.reduce((sum, s) => sum + stageProgress(s), 0);
  return Math.round(total / stages.length);
}
