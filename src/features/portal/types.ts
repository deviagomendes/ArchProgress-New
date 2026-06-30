import type { IssueSeverity, IssueStatus } from "@prisma/client";

import type { StageStatus } from "@/features/stages/types";

/** Lightweight project card for portal list. */
export interface PortalProjectDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  stageCount: number;
}

export interface PortalChecklistItemDTO {
  id: string;
  label: string;
  checked: boolean;
}

/** Stage visible in portal project detail. */
export interface PortalStageDTO {
  id: string;
  name: string;
  description: string | null;
  status: StageStatus;
  progress: number;
  blockReason: string | null;
  order: number;
  checklistItems: PortalChecklistItemDTO[];
}

export interface PortalDiaryEntryDTO {
  id: string;
  title: string;
  content: string | null;
  entryDate: string;
  tag: string | null;
  fileAssets: {
    id: string;
    fileName: string;
    blobUrl: string;
  }[];
}

export interface PortalIssueDTO {
  id: string;
  title: string;
  description: string | null;
  status: IssueStatus;
  severity: IssueSeverity;
  dueDate: string | null;
}

export interface PortalFileAssetDTO {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  blobUrl: string;
  createdAt: string;
}

/** Full project detail in portal. */
export interface PortalProjectDetailDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  address: string | null;
  progress: number;
  stages: PortalStageDTO[];
  diaryEntries: PortalDiaryEntryDTO[];
  issues: PortalIssueDTO[];
  fileAssets: PortalFileAssetDTO[];
}
