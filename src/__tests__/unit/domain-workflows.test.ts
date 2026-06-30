import { describe, expect, it } from "vitest";

import { isOpenBlockingIssue, resolvedAtForIssueStatus } from "@/features/issues/domain/issue-workflow";
import { assertCanSetProjectStatus, isPortalVisible } from "@/features/projects/domain/project-workflow";
import {
  assertValidStageUpdate,
  canManuallyUnblockStage,
  deriveStageStatusFromProgress,
  progressFromChecklist,
} from "@/features/stages/domain/stage-workflow";

describe("Domain workflows", () => {
  describe("project workflow", () => {
    it("rejects completion when any stage is incomplete", () => {
      expect(() =>
        assertCanSetProjectStatus("COMPLETED", [
          { status: "COMPLETED", progress: 100 },
          { status: "IN_PROGRESS", progress: 80 },
        ]),
      ).toThrow("todas as etapas");
    });

    it("allows completion when every stage is complete", () => {
      expect(() =>
        assertCanSetProjectStatus("COMPLETED", [
          { status: "COMPLETED", progress: 100 },
          { status: "COMPLETED", progress: 100 },
        ]),
      ).not.toThrow();
    });

    it("treats only CLIENT visibility as portal-visible in the MVP", () => {
      expect(isPortalVisible("CLIENT")).toBe(true);
      expect(isPortalVisible("INTERNAL")).toBe(false);
      expect(isPortalVisible("PUBLIC")).toBe(false);
    });
  });

  describe("stage workflow", () => {
    it("requires completed stages to have 100 percent progress", () => {
      expect(() => assertValidStageUpdate({ status: "COMPLETED", progress: 99 })).toThrow("100%");
    });

    it("requires a reason or blocking issue for blocked stages", () => {
      expect(() => assertValidStageUpdate({ status: "BLOCKED", progress: 20 })).toThrow("bloqueada");
      expect(() =>
        assertValidStageUpdate({ status: "BLOCKED", progress: 20, blockReason: "Aguardando laudo" }),
      ).not.toThrow();
      expect(() =>
        assertValidStageUpdate({ status: "BLOCKED", progress: 20, hasOpenBlockingIssue: true }),
      ).not.toThrow();
    });

    it("derives status and progress from checklist completion", () => {
      expect(progressFromChecklist({ total: 4, checked: 3 })).toBe(75);
      expect(deriveStageStatusFromProgress(0, "IN_PROGRESS")).toBe("NOT_STARTED");
      expect(deriveStageStatusFromProgress(50, "NOT_STARTED")).toBe("IN_PROGRESS");
      expect(deriveStageStatusFromProgress(100, "IN_PROGRESS")).toBe("COMPLETED");
    });

    it("only allows manual unblock when no blocking issue remains open", () => {
      expect(canManuallyUnblockStage(true)).toBe(false);
      expect(canManuallyUnblockStage(false)).toBe(true);
    });
  });

  describe("issue workflow", () => {
    it("sets resolvedAt only for resolved issues", () => {
      const now = new Date("2026-06-27T12:00:00.000Z");
      expect(resolvedAtForIssueStatus("RESOLVED", now)).toBe(now);
      expect(resolvedAtForIssueStatus("CANCELLED", now)).toBeNull();
      expect(resolvedAtForIssueStatus("IN_PROGRESS", now)).toBeNull();
    });

    it("identifies only unresolved blocking issues as open blockers", () => {
      expect(isOpenBlockingIssue({ status: "OPEN", blocking: true })).toBe(true);
      expect(isOpenBlockingIssue({ status: "RESOLVED", blocking: true })).toBe(false);
      expect(isOpenBlockingIssue({ status: "CANCELLED", blocking: true })).toBe(false);
      expect(isOpenBlockingIssue({ status: "OPEN", blocking: false })).toBe(false);
    });
  });
});
