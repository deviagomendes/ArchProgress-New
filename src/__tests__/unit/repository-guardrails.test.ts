import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTestAppContext } from "@/__tests__/factories";

const prismaMock = vi.hoisted(() => ({
  $transaction: vi.fn(),
  clientProjectAccess: {
    findMany: vi.fn(),
  },
  fileAsset: {
    create: vi.fn(),
  },
  project: {
    create: vi.fn(),
    findFirst: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: prismaMock,
}));

import { createFileAsset } from "@/features/files/repository";
import { getPortalProjects } from "@/features/portal/queries/get-portal-projects";
import { createProject, updateProject } from "@/features/projects/repository/project-repository";

describe("Repository guardrails", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("ignores fake tenantId in project creation input", async () => {
    const ctx = createTestAppContext({ tenantId: "tenant-a", userId: "user-a", role: "ADMIN" });
    const tx = {
      address: { create: vi.fn() },
      project: { create: vi.fn().mockResolvedValue({ id: "project-a" }) },
    };

    prismaMock.$transaction.mockImplementation(async (callback) => callback(tx));

    await createProject(ctx, {
      name: "Projeto A",
      status: "DRAFT",
      tenantId: "tenant-b",
    } as never);

    expect(tx.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: "tenant-a",
          createdBy: "user-a",
        }),
      }),
    );
  });

  it("rejects updates when project is not found in the current tenant", async () => {
    const ctx = createTestAppContext({ tenantId: "tenant-a", role: "ADMIN" });
    prismaMock.project.findFirst.mockResolvedValue(null);

    await expect(updateProject(ctx, "project-from-tenant-b", { name: "Novo nome" })).rejects.toThrow(
      "não pertence ao seu escritório",
    );
  });

  it("rejects file metadata for a project outside the current tenant", async () => {
    const ctx = createTestAppContext({ tenantId: "tenant-a", role: "ADMIN" });
    prismaMock.project.findFirst.mockResolvedValue(null);

    await expect(
      createFileAsset(ctx, {
        fileName: "a.pdf",
        originalName: "a.pdf",
        mimeType: "application/pdf",
        size: 10,
        blobUrl: "https://blob.example/a.pdf",
        blobPath: "tenants/tenant-b/projects/project-b/a.pdf",
        projectId: "project-b",
      }),
    ).rejects.toThrow("Projeto do arquivo");
  });

  it("portal project query filters by client profile and tenant access", async () => {
    const ctx = createTestAppContext({
      tenantId: "tenant-a",
      role: "VIEWER",
      membershipId: null,
      clientProfileId: "client-a",
    });
    prismaMock.clientProjectAccess.findMany.mockResolvedValue([]);

    await getPortalProjects(ctx);

    expect(prismaMock.clientProjectAccess.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          clientProfileId: "client-a",
          tenantId: "tenant-a",
          project: { tenantId: "tenant-a" },
        }),
      }),
    );
  });
});
