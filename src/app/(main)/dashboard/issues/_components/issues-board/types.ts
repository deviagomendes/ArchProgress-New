import type { IssueSeverity, IssueStatus } from "@prisma/client";

export type { IssueSeverity, IssueStatus };

export type Issue = {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  severity: IssueSeverity;
  project: string;
  dueDate: string;
};

export type BoardState = Record<IssueStatus, Issue[]>;

export type ColumnDef = {
  id: IssueStatus;
  title: string;
};
