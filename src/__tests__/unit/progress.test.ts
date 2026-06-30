import { describe, expect, it } from "vitest";

import { projectProgress, stageProgress } from "@/lib/progress";

describe("Progress calculation", () => {
  describe("stageProgress", () => {
    it("returns explicit progress for in-progress stages", () => {
      expect(stageProgress({ status: "IN_PROGRESS", progress: 37 })).toBe(37);
    });

    it("forces completed stages to 100", () => {
      expect(stageProgress({ status: "COMPLETED", progress: 40 })).toBe(100);
    });

    it("clamps invalid progress into the valid range", () => {
      expect(stageProgress({ status: "IN_PROGRESS", progress: -5 })).toBe(0);
      expect(stageProgress({ status: "IN_PROGRESS", progress: 120 })).toBe(100);
    });

    it("returns 0 for non-finite progress", () => {
      expect(stageProgress({ status: "IN_PROGRESS", progress: Number.NaN })).toBe(0);
    });
  });

  describe("projectProgress", () => {
    it("returns 0 for empty stages", () => {
      expect(projectProgress([])).toBe(0);
    });

    it("returns 100 when all stages are completed", () => {
      expect(
        projectProgress([
          { status: "COMPLETED", progress: 100 },
          { status: "COMPLETED", progress: 100 },
          { status: "COMPLETED", progress: 100 },
        ]),
      ).toBe(100);
    });

    it("returns 0 when all stages are not started", () => {
      expect(
        projectProgress([
          { status: "NOT_STARTED", progress: 0 },
          { status: "NOT_STARTED", progress: 0 },
        ]),
      ).toBe(0);
    });

    it("calculates mixed explicit progress correctly", () => {
      expect(
        projectProgress([
          { status: "COMPLETED", progress: 100 },
          { status: "IN_PROGRESS", progress: 20 },
          { status: "NOT_STARTED", progress: 0 },
        ]),
      ).toBe(40);
    });

    it("rounds the average", () => {
      expect(
        projectProgress([
          { status: "COMPLETED", progress: 100 },
          { status: "IN_PROGRESS", progress: 51 },
        ]),
      ).toBe(76);
      expect(
        projectProgress([
          { status: "COMPLETED", progress: 100 },
          { status: "BLOCKED", progress: 10 },
          { status: "NOT_STARTED", progress: 0 },
        ]),
      ).toBe(37);
    });

    it("handles a single stage", () => {
      expect(projectProgress([{ status: "COMPLETED", progress: 10 }])).toBe(100);
      expect(projectProgress([{ status: "IN_PROGRESS", progress: 25 }])).toBe(25);
    });
  });
});
