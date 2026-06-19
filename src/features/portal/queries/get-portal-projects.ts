import { cache } from "react";

import type { PortalProjectDetailDTO, PortalProjectDTO, PortalStageDTO } from "@/features/portal/types";
import type { StageStatus } from "@/features/stages/types";
import { prisma } from "@/lib/db";
import { projectProgress } from "@/lib/progress";
import type { AppContext } from "@/lib/tenant/app-context";

type PortalProjectAccessRecord = {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    stages: { status: StageStatus }[];
  };
};

import type { IssueSeverity, IssueStatus } from "@prisma/client";

type PortalProjectDetailAccessRecord = {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    address: string | null;
    stages: {
      id: string;
      name: string;
      description: string | null;
      status: StageStatus;
      order: number;
      checklistItems: {
        id: string;
        label: string;
        checked: boolean;
      }[];
    }[];
    diaryEntries: {
      id: string;
      title: string;
      content: string | null;
      entryDate: Date;
      tag: string | null;
      fileAssets: {
        id: string;
        fileName: string;
        blobUrl: string;
      }[];
    }[];
    issues: {
      id: string;
      title: string;
      description: string | null;
      status: IssueStatus;
      severity: IssueSeverity;
      dueDate: Date | null;
    }[];
    fileAssets: {
      id: string;
      fileName: string;
      originalName: string;
      mimeType: string;
      size: number;
      blobUrl: string;
      createdAt: Date;
    }[];
  };
};

/**
 * List projects linked to the authenticated client profile.
 * Filters by ClientProjectAccess and tenantId.
 */
export const getPortalProjects = cache(async (ctx: AppContext): Promise<PortalProjectDTO[]> => {
  if (!ctx.clientProfileId) {
    throw new Error("Acesso negado: perfil de cliente não encontrado.");
  }

  const accesses = await prisma.clientProjectAccess.findMany({
    where: {
      clientProfileId: ctx.clientProfileId,
      project: { tenantId: ctx.tenantId },
    },
    include: {
      project: {
        include: {
          stages: { select: { status: true } },
        },
      },
    },
  });

  return (accesses as unknown as PortalProjectAccessRecord[]).map((a) => {
    const stageStatuses = a.project.stages.map((s) => s.status);
    return {
      id: a.project.id,
      name: a.project.name,
      description: a.project.description,
      status: a.project.status,
      progress: projectProgress(stageStatuses),
      stageCount: a.project.stages.length,
    };
  });
});

/**
 * Get detail of a linked project for the portal.
 */
export const getPortalProjectDetail = cache(
  async (ctx: AppContext, projectId: string): Promise<PortalProjectDetailDTO | null> => {
    if (!ctx.clientProfileId) return null;

    const access = await prisma.clientProjectAccess.findFirst({
      where: {
        clientProfileId: ctx.clientProfileId,
        projectId,
        project: { tenantId: ctx.tenantId },
      },
      include: {
        project: {
          include: {
            stages: {
              orderBy: { order: "asc" },
              include: {
                checklistItems: {
                  orderBy: { order: "asc" },
                },
              },
            },
            diaryEntries: {
              where: {
                visibility: { in: ["CLIENT", "PUBLIC"] },
              },
              include: {
                fileAssets: {
                  select: {
                    id: true,
                    fileName: true,
                    blobUrl: true,
                  },
                },
              },
              orderBy: {
                entryDate: "desc",
              },
            },
            issues: {
              where: {
                visibility: { in: ["CLIENT", "PUBLIC"] },
              },
              orderBy: {
                createdAt: "desc",
              },
            },
            fileAssets: {
              where: {
                visibility: { in: ["CLIENT", "PUBLIC"] },
              },
              orderBy: {
                createdAt: "desc",
              },
            },
          },
        },
      },
    });

    if (!access) return null;

    const p = (access as unknown as PortalProjectDetailAccessRecord).project;
    const stageStatuses = p.stages.map((s) => s.status);

    return {
      id: p.id,
      name: p.name,
      description: p.description,
      status: p.status,
      address: p.address,
      progress: projectProgress(stageStatuses),
      stages: p.stages.map(
        (s): PortalStageDTO => ({
          id: s.id,
          name: s.name,
          description: s.description,
          status: s.status,
          order: s.order,
          checklistItems: s.checklistItems.map((c) => ({
            id: c.id,
            label: c.label,
            checked: c.checked,
          })),
        }),
      ),
      diaryEntries: p.diaryEntries.map((e) => ({
        id: e.id,
        title: e.title,
        content: e.content,
        entryDate: e.entryDate.toISOString(),
        tag: e.tag,
        fileAssets: e.fileAssets.map((fa) => ({
          id: fa.id,
          fileName: fa.fileName,
          blobUrl: fa.blobUrl,
        })),
      })),
      issues: p.issues.map((i) => ({
        id: i.id,
        title: i.title,
        description: i.description,
        status: i.status,
        severity: i.severity,
        dueDate: i.dueDate?.toISOString() ?? null,
      })),
      fileAssets: p.fileAssets.map((f) => ({
        id: f.id,
        fileName: f.fileName,
        originalName: f.originalName,
        mimeType: f.mimeType,
        size: f.size,
        blobUrl: f.blobUrl,
        createdAt: f.createdAt.toISOString(),
      })),
    };
  },
);
