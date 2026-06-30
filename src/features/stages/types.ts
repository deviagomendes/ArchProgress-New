/**
 * Stage DTO types — safe for UI exposure.
 */

export type StageStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";

/** Cross-project stage overview item. */
export interface StageOverviewItemDTO {
  id: string;
  name: string;
  description: string | null;
  status: StageStatus;
  progress: number;
  blockReason: string | null;
  order: number;
  projectId: string;
  projectName: string;
  startDate: string | null;
  endDate: string | null;
}
