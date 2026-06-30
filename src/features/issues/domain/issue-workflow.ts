export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";

export type IssueBlockingSnapshot = {
  status: IssueStatus;
  blocking: boolean;
};

export function resolvedAtForIssueStatus(status: IssueStatus, now: Date = new Date()): Date | null {
  return status === "RESOLVED" ? now : null;
}

export function isOpenBlockingIssue(issue: IssueBlockingSnapshot): boolean {
  return issue.blocking && issue.status !== "RESOLVED" && issue.status !== "CANCELLED";
}
