import { IssueSeverity, IssueStatus, Visibility } from "@prisma/client";
import { z } from "zod";

export const createIssueSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  description: z.string().optional(),
  severity: z.nativeEnum(IssueSeverity).default(IssueSeverity.MEDIUM),
  status: z.nativeEnum(IssueStatus).default(IssueStatus.OPEN),
  visibility: z.nativeEnum(Visibility).default(Visibility.INTERNAL),
  projectId: z.string().min(1, "O projeto é obrigatório."),
  stageId: z.string().optional().nullable(),
  assignedTo: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  blocking: z.coerce.boolean().default(false),
});

export const updateIssueStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(IssueStatus),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueStatusInput = z.infer<typeof updateIssueStatusSchema>;
