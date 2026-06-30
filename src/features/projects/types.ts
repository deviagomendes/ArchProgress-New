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
  progress: number;
  blockReason: string | null;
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

export interface DiaryEntrySummaryDTO {
  id: string;
  title: string;
  content: string | null;
  entryDate: string;
  visibility: string;
  tag: string | null;
  stageName: string | null;
  authorName: string | null;
  fileCount: number;
}

export interface IssueSummaryDTO {
  id: string;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  dueDate: string | null;
  blocking: boolean;
  stageId: string | null;
  stageName: string | null;
  assigneeName: string | null;
}

export interface FileAssetSummaryDTO {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  blobUrl: string;
  category: string | null;
  visibility: string;
  createdAt: string;
  uploaderName: string | null;
}

/** Address exposed to the UI (no Prisma objects). */
export interface AddressDTO {
  id: string;
  postalCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  country: string;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Project list item (lightweight). */
export interface ProjectListItemDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  code: string | null;
  projectType: string | null;
  address: AddressDTO | null;
  progress: number;
  stageCount: number;
  clientCount: number;
  createdAt: string;
  currency: string;
  estimatedBudget: string | null;
  actualCost: string | null;
  areaM2: string | null;
  expectedEndDate: string | null;
}

/** Full project detail with nested data. */
export interface ProjectDetailDTO {
  id: string;
  name: string;
  description: string | null;
  status: string;
  code: string | null;
  projectType: string | null;
  address: AddressDTO | null;
  startDate: string | null;
  expectedEndDate: string | null;
  actualEndDate: string | null;
  progress: number;
  currency: string;
  estimatedBudget: string | null;
  actualCost: string | null;
  areaM2: string | null;
  stages: StageSummaryDTO[];
  linkedClients: LinkedClientDTO[];
  diaryEntries: DiaryEntrySummaryDTO[];
  issues: IssueSummaryDTO[];
  files: FileAssetSummaryDTO[];
  createdAt: string;
}
