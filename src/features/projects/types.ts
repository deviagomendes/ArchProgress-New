/**
 * Project DTO types — safe for UI exposure (no Prisma objects).
 */

import type { StageStatus } from "@/features/stages/types";

export interface ChecklistItemDTO {
  id: string;
  label: string;
  checked: boolean;
  order: number;
}

/** Stage summary used in project detail lists. */
export interface StageSummaryDTO {
  id: string;
  name: string;
  description: string | null;
  order: number;
  status: StageStatus;
  startDate: string | null;
  endDate: string | null;
  checklistItems: ChecklistItemDTO[];
}

/** Client info shown within project detail. */
export interface LinkedClientDTO {
  id: string;
  clientProfileId: string;
  clientName: string;
  clientEmail: string;
  company: string | null;
}

/** Project list item (lightweight). */
export interface ProjectListItemDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  address: string | null;
  progress: number;
  stageCount: number;
  clientCount: number;
  createdAt: string;
}

/** Full project detail with nested data. */
export interface ProjectDetailDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  address: string | null;
  startDate: string | null;
  endDate: string | null;
  progress: number;
  stages: StageSummaryDTO[];
  linkedClients: LinkedClientDTO[];
  createdAt: string;
}
