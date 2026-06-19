import { IssueSeverity, IssueStatus } from "@prisma/client";
import { z } from "zod";

export const createIssueSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  description: z.string().optional(),
  severity: z.nativeEnum(IssueSeverity).default(IssueSeverity.MEDIUM),
  status: z.nativeEnum(IssueStatus).default(IssueStatus.OPEN),
  projectId: z.string().min(1, "O projeto é obrigatório."),
  assignedTo: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});

export const updateIssueStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(IssueStatus),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueStatusInput = z.infer<typeof updateIssueStatusSchema>;
