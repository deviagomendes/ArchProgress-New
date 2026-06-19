/**
 * Progress calculation utilities.
 *
 * Project progress is derived deterministically from stage statuses:
 * - COMPLETED  → 100
 * - IN_PROGRESS → 50
 * - BLOCKED    → 0
 * - NOT_STARTED → 0
 *
 * Project progress = rounded average of all stages, 0 for no stages.
 */

import type { StageStatus } from "@/features/stages/types";

const STAGE_PROGRESS_MAP: Record<StageStatus, number> = {
  COMPLETED: 100,
  IN_PROGRESS: 50,
  BLOCKED: 0,
  NOT_STARTED: 0,
};

/**
 * Calculate the numeric progress value for a single stage status.
 */
export function stageProgress(status: StageStatus): number {
  return STAGE_PROGRESS_MAP[status] ?? 0;
}

/**
 * Calculate consolidated project progress from an array of stage statuses.
 * Returns 0 for projects with no stages.
 */
export function projectProgress(stages: StageStatus[]): number {
  if (stages.length === 0) return 0;
  const total = stages.reduce((sum, s) => sum + stageProgress(s), 0);
  return Math.round(total / stages.length);
}
