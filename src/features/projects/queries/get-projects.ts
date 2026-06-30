import { cache } from "react";

import type { AddressDTO, ProjectDetailDTO, ProjectListItemDTO } from "@/features/projects/types";
import type { StageStatus } from "@/features/stages/types";
import { prisma } from "@/lib/db";
import { projectProgress } from "@/lib/progress";
import type { AppContext } from "@/lib/tenant/app-context";

type AddressRecord = {
  id: string;
  postalCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  country: string;
  formattedAddress: string | null;
  latitude: number | null;
  longitude: number | null;
};

type ProjectListRecord = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  code: string | null;
  projectType: string | null;
  currency: string;
  estimatedBudget: unknown | null;
  actualCost: unknown | null;
  areaM2: unknown | null;
  expectedEndDate: Date | null;
  createdAt: Date;
  stages: { status: StageStatus; progress: number }[];
  clientAccess: { id: string }[];
  address: AddressRecord | null;
};

type ProjectDetailRecord = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  code: string | null;
  projectType: string | null;
  currency: string;
  estimatedBudget: unknown | null;
  actualCost: unknown | null;
  areaM2: unknown | null;
  startDate: Date | null;
  expectedEndDate: Date | null;
  actualEndDate: Date | null;
  createdAt: Date;
  stages: {
    id: string;
    name: string;
    description: string | null;
    order: number;
    status: StageStatus;
    progress: number;
    blockReason: string | null;
    startDate: Date | null;
    endDate: Date | null;
    checklistItems: {
      id: string;
      label: string;
      checked: boolean;
      order: number;
    }[];
  }[];
  clientAccess: {
    id: string;
    clientProfileId: string;
    clientProfile: {
      name: string | null;
      email: string;
      company: string | null;
      user: { id: string; name: string | null; email: string } | null;
    };
  }[];
  diaryEntries: {
    id: string;
    title: string;
    content: string | null;
    entryDate: Date;
    visibility: string;
    tag: string | null;
    stage: { name: string } | null;
    createdBy_: { name: string | null; email: string };
    fileAssets: { id: string }[];
  }[];
  issues: {
    id: string;
    title: string;
    description: string | null;
    severity: string;
    status: string;
    dueDate: Date | null;
    blocking: boolean;
    stageId: string | null;
    stage: { name: string } | null;
    assignedTo_: { name: string | null; email: string } | null;
  }[];
  fileAssets: {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    blobUrl: string;
    category: string | null;
    visibility: string;
    createdAt: Date;
    uploadedBy_: { name: string | null; email: string } | null;
  }[];
  address: AddressRecord | null;
};

function mapAddress(a: AddressRecord | null): AddressDTO | null {
  if (!a) return null;
  return {
    id: a.id,
    postalCode: a.postalCode,
    street: a.street,
    number: a.number,
    complement: a.complement,
    neighborhood: a.neighborhood,
    city: a.city,
    state: a.state,
    country: a.country,
    formattedAddress: a.formattedAddress,
    latitude: a.latitude,
    longitude: a.longitude,
  };
}

function toDecimalString(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  return String(val);
}

function internalProjectWhere(ctx: AppContext, extra: Record<string, unknown> = {}) {
  return {
    ...extra,
    tenantId: ctx.tenantId,
    ...(ctx.role === "ADMIN"
      ? {}
      : {
          members: {
            some: {
              userId: ctx.userId,
              tenantId: ctx.tenantId,
            },
          },
        }),
  };
}

/**
 * Get all projects for the current tenant, with progress and counts.
 */
export const getProjects = cache(async (ctx: AppContext): Promise<ProjectListItemDTO[]> => {
  const projects = await prisma.project.findMany({
    where: internalProjectWhere(ctx),
    orderBy: { createdAt: "desc" },
    include: {
      stages: { select: { status: true, progress: true } },
      clientAccess: { select: { id: true } },
      address: true,
    },
  });

  return (projects as unknown as ProjectListRecord[]).map((p) => {
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      status: p.status,
      code: p.code,
      projectType: p.projectType,
      address: mapAddress(p.address),
      progress: projectProgress(p.stages),
      stageCount: p.stages.length,
      clientCount: p.clientAccess.length,
      createdAt: p.createdAt.toISOString(),
      currency: p.currency,
      estimatedBudget: toDecimalString(p.estimatedBudget),
      actualCost: toDecimalString(p.actualCost),
      areaM2: toDecimalString(p.areaM2),
      expectedEndDate: p.expectedEndDate?.toISOString() ?? null,
    };
  });
});

/**
 * Get a single project by ID with full detail, scoped to the current tenant.
 */
export const getProjectById = cache(async (ctx: AppContext, projectId: string): Promise<ProjectDetailDTO | null> => {
  const project = await prisma.project.findFirst({
    where: internalProjectWhere(ctx, { id: projectId }),
    include: {
      stages: {
        orderBy: { order: "asc" },
        include: {
          checklistItems: {
            orderBy: { order: "asc" },
          },
        },
      },
      clientAccess: {
        include: {
          clientProfile: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
      },
      diaryEntries: {
        orderBy: { entryDate: "desc" },
        take: 8,
        include: {
          stage: { select: { name: true } },
          createdBy_: { select: { name: true, email: true } },
          fileAssets: { select: { id: true } },
        },
      },
      issues: {
        orderBy: [{ blocking: "desc" }, { createdAt: "desc" }],
        take: 12,
        include: {
          stage: { select: { name: true } },
          assignedTo_: { select: { name: true, email: true } },
        },
      },
      fileAssets: {
        where: { diaryEntryId: null },
        orderBy: { createdAt: "desc" },
        take: 12,
        include: {
          uploadedBy_: { select: { name: true, email: true } },
        },
      },
      address: true,
    },
  });

  if (!project) return null;

  const typedProject = project as unknown as ProjectDetailRecord;
  return {
    id: typedProject.id,
    name: typedProject.name,
    description: typedProject.description,
    status: typedProject.status,
    code: typedProject.code,
    projectType: typedProject.projectType,
    address: mapAddress(typedProject.address),
    startDate: typedProject.startDate?.toISOString() ?? null,
    expectedEndDate: typedProject.expectedEndDate?.toISOString() ?? null,
    actualEndDate: typedProject.actualEndDate?.toISOString() ?? null,
    progress: projectProgress(typedProject.stages),
    currency: typedProject.currency,
    estimatedBudget: toDecimalString(typedProject.estimatedBudget),
    actualCost: toDecimalString(typedProject.actualCost),
    areaM2: toDecimalString(typedProject.areaM2),
    stages: typedProject.stages.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      order: s.order,
      status: s.status,
      progress: s.progress,
      blockReason: s.blockReason,
      startDate: s.startDate?.toISOString() ?? null,
      endDate: s.endDate?.toISOString() ?? null,
      checklistItems: s.checklistItems.map((c) => ({
        id: c.id,
        label: c.label,
        checked: c.checked,
        order: c.order,
      })),
    })),
    linkedClients: typedProject.clientAccess.map((ca) => ({
      id: ca.id,
      clientProfileId: ca.clientProfileId,
      clientName: ca.clientProfile.name ?? ca.clientProfile.user?.name ?? ca.clientProfile.email,
      clientEmail: ca.clientProfile.email,
      company: ca.clientProfile.company,
    })),
    diaryEntries: typedProject.diaryEntries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      content: entry.content,
      entryDate: entry.entryDate.toISOString(),
      visibility: entry.visibility,
      tag: entry.tag,
      stageName: entry.stage?.name ?? null,
      authorName: entry.createdBy_.name ?? entry.createdBy_.email,
      fileCount: entry.fileAssets.length,
    })),
    issues: typedProject.issues.map((issue) => ({
      id: issue.id,
      title: issue.title,
      description: issue.description,
      severity: issue.severity,
      status: issue.status,
      dueDate: issue.dueDate?.toISOString() ?? null,
      blocking: issue.blocking,
      stageId: issue.stageId,
      stageName: issue.stage?.name ?? null,
      assigneeName: issue.assignedTo_?.name ?? issue.assignedTo_?.email ?? null,
    })),
    files: typedProject.fileAssets.map((file) => ({
      id: file.id,
      originalName: file.originalName,
      mimeType: file.mimeType,
      size: file.size,
      blobUrl: file.blobUrl,
      category: file.category,
      visibility: file.visibility,
      createdAt: file.createdAt.toISOString(),
      uploaderName: file.uploadedBy_?.name ?? file.uploadedBy_?.email ?? null,
    })),
    createdAt: typedProject.createdAt.toISOString(),
  };
});
