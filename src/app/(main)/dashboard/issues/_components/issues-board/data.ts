import type { IssueSeverity, IssueStatus } from "@prisma/client";

import type { BoardState, ColumnDef, Issue } from "./types";

type BoardIssueRecord = {
  id: string;
  title: string;
  description: string | null;
  status: IssueStatus;
  severity: IssueSeverity;
  dueDate: Date | string | null;
  project: {
    name: string;
  };
};

export const columns: ColumnDef[] = [
  { id: "OPEN", title: "Aberto" },
  { id: "IN_PROGRESS", title: "Em andamento" },
  { id: "RESOLVED", title: "Resolvido" },
  { id: "CANCELLED", title: "Cancelado" },
] as const;

export const columnIds = columns.map((column) => column.id) as IssueStatus[];

export function buildBoard(dbIssues: BoardIssueRecord[]): BoardState {
  const board: BoardState = {
    OPEN: [],
    IN_PROGRESS: [],
    RESOLVED: [],
    CANCELLED: [],
  };

  for (const issue of dbIssues) {
    const mapped: Issue = {
      id: issue.id,
      title: issue.title,
      description: issue.description ?? "",
      status: issue.status,
      severity: issue.severity,
      project: issue.project.name,
      dueDate: issue.dueDate
        ? new Date(issue.dueDate).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          })
        : "",
    };

    if (board[mapped.status]) {
      board[mapped.status].push(mapped);
    }
  }

  return board;
}

export function findColumnId(board: BoardState, issueId: string): IssueStatus | undefined {
  return columnIds.find((columnId) => board[columnId]?.some((issue) => issue.id === issueId));
}

export function findIssue(board: BoardState, issueId: string): Issue | undefined {
  for (const columnId of columnIds) {
    const issue = board[columnId]?.find((item) => item.id === issueId);
    if (issue) return issue;
  }
  return undefined;
}
