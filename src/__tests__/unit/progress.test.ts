import { describe, expect, it } from "vitest";

import { projectProgress, stageProgress } from "@/lib/progress";

describe("Progress calculation", () => {
  describe("stageProgress", () => {
    it("returns 100 for COMPLETED", () => {
      expect(stageProgress("COMPLETED")).toBe(100);
    });

    it("returns 50 for IN_PROGRESS", () => {
      expect(stageProgress("IN_PROGRESS")).toBe(50);
    });

    it("returns 0 for NOT_STARTED", () => {
      expect(stageProgress("NOT_STARTED")).toBe(0);
    });

    it("returns 0 for BLOCKED", () => {
      expect(stageProgress("BLOCKED")).toBe(0);
    });
  });

  describe("projectProgress", () => {
    it("returns 0 for empty stages", () => {
      expect(projectProgress([])).toBe(0);
    });

    it("returns 100 when all stages are completed", () => {
      expect(projectProgress(["COMPLETED", "COMPLETED", "COMPLETED"])).toBe(100);
    });

    it("returns 0 when all stages are not started", () => {
      expect(projectProgress(["NOT_STARTED", "NOT_STARTED"])).toBe(0);
    });

    it("calculates mixed stages correctly", () => {
      // 100 + 50 + 0 = 150 / 3 = 50
      expect(projectProgress(["COMPLETED", "IN_PROGRESS", "NOT_STARTED"])).toBe(50);
    });

    it("rounds the average", () => {
      // 100 + 50 = 150 / 2 = 75
      expect(projectProgress(["COMPLETED", "IN_PROGRESS"])).toBe(75);
      // 100 + 0 + 0 = 100 / 3 = 33.33 -> 33
      expect(projectProgress(["COMPLETED", "BLOCKED", "NOT_STARTED"])).toBe(33);
    });

    it("handles a single stage", () => {
      expect(projectProgress(["COMPLETED"])).toBe(100);
      expect(projectProgress(["IN_PROGRESS"])).toBe(50);
    });
  });
});
