import type { z } from "zod";

import { assertCanSetProjectStatus, type ProjectStatus } from "@/features/projects/domain/project-workflow";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";
import type { createProjectSchema } from "@/lib/validations/project-schemas";

/**
 * Project repository — all write operations are tenant-scoped.
 *
 * Every function receives AppContext and filters by tenantId.
 * Never accept tenantId from the frontend.
 */

type CreateProjectInput = z.infer<typeof createProjectSchema>;

/**
 * Check if an address payload is effectively empty (all fields null/undefined/empty).
 */
function isAddressEmpty(address: Record<string, unknown> | null | undefined): boolean {
  if (!address) return true;
  return !Object.values(address).some((v) => v !== null && v !== undefined && v !== "");
}

export async function createProject(ctx: AppContext, data: CreateProjectInput) {
  const {
    address: addressData,
    latitude,
    longitude,
    startDate,
    expectedEndDate,
    actualEndDate,
    ...projectFields
  } = data;

  const hasAddress = !isAddressEmpty(addressData);
  if (projectFields.status) {
    assertCanSetProjectStatus(projectFields.status as ProjectStatus, []);
  }

  return prisma.$transaction(async (tx) => {
    let addressId: string | null = null;

    if (hasAddress && addressData) {
      const address = await tx.address.create({
        data: {
          postalCode: addressData.postalCode || null,
          street: addressData.street || null,
          number: addressData.number || null,
          complement: addressData.complement || null,
          neighborhood: addressData.neighborhood || null,
          city: addressData.city || null,
          state: addressData.state || null,
          country: addressData.country || "BR",
          formattedAddress: addressData.formattedAddress || null,
          latitude: addressData.latitude ?? null,
          longitude: addressData.longitude ?? null,
          tenantId: ctx.tenantId,
        },
      });
      addressId = address.id;
    }

    const project = await tx.project.create({
      data: {
        ...projectFields,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        startDate: startDate ? new Date(startDate) : null,
        expectedEndDate: expectedEndDate ? new Date(expectedEndDate) : null,
        actualEndDate: actualEndDate ? new Date(actualEndDate) : null,
        addressId,
        tenantId: ctx.tenantId,
        createdBy: ctx.userId,
      },
    });

    return project;
  });
}

export async function updateProject(ctx: AppContext, projectId: string, data: Partial<CreateProjectInput>) {
  const {
    address: addressData,
    latitude,
    longitude,
    startDate,
    expectedEndDate,
    actualEndDate,
    ...projectFields
  } = data;

  const hasAddress = !isAddressEmpty(addressData);

  // First verify the project belongs to the tenant and get current addressId
  const existing = await prisma.project.findFirst({
    where: { id: projectId, tenantId: ctx.tenantId },
    select: {
      id: true,
      addressId: true,
      stages: { select: { status: true, progress: true } },
    },
  });

  if (!existing) {
    throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
  }

  if (projectFields.status) {
    assertCanSetProjectStatus(projectFields.status as ProjectStatus, existing.stages);
  }

  return prisma.$transaction(async (tx) => {
    let addressId: string | null = existing.addressId;

    if (hasAddress && addressData) {
      // Create or update address based on whether one already exists
      if (addressId) {
        await tx.address.updateMany({
          where: { id: addressId, tenantId: ctx.tenantId },
          data: {
            postalCode: addressData.postalCode ?? undefined,
            street: addressData.street ?? undefined,
            number: addressData.number ?? undefined,
            complement: addressData.complement ?? undefined,
            neighborhood: addressData.neighborhood ?? undefined,
            city: addressData.city ?? undefined,
            state: addressData.state ?? undefined,
            country: addressData.country ?? undefined,
            formattedAddress: addressData.formattedAddress ?? undefined,
            latitude: addressData.latitude ?? undefined,
            longitude: addressData.longitude ?? undefined,
          },
        });
      } else {
        // Create new address
        const address = await tx.address.create({
          data: {
            postalCode: addressData.postalCode || null,
            street: addressData.street || null,
            number: addressData.number || null,
            complement: addressData.complement || null,
            neighborhood: addressData.neighborhood || null,
            city: addressData.city || null,
            state: addressData.state || null,
            country: addressData.country || "BR",
            formattedAddress: addressData.formattedAddress || null,
            latitude: addressData.latitude ?? null,
            longitude: addressData.longitude ?? null,
            tenantId: ctx.tenantId,
          },
        });
        addressId = address.id;
      }
    } else if (!hasAddress && addressData !== undefined) {
      // Address data was explicitly cleared — remove existing address relation
      addressId = null;
    }

    const updated = await tx.project.updateMany({
      where: { id: projectId, tenantId: ctx.tenantId },
      data: {
        ...projectFields,
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : undefined,
        expectedEndDate:
          expectedEndDate !== undefined ? (expectedEndDate ? new Date(expectedEndDate) : null) : undefined,
        actualEndDate: actualEndDate !== undefined ? (actualEndDate ? new Date(actualEndDate) : null) : undefined,
        addressId,
      },
    });

    if (updated.count === 0) {
      throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
    }

    const project = await tx.project.findFirst({
      where: { id: projectId, tenantId: ctx.tenantId },
    });

    if (!project) {
      throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
    }

    return project;
  });
}

export async function deleteProject(ctx: AppContext, projectId: string) {
  const project = await prisma.project.deleteMany({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
    },
  });

  if (project.count === 0) {
    throw new Error("Projeto não encontrado ou não pertence ao seu escritório.");
  }

  return project;
}

export async function addProjectMember(
  ctx: AppContext,
  projectId: string,
  userId: string,
  role: "ADMIN" | "MEMBER" | "VIEWER" = "MEMBER",
) {
  // Verify project belongs to tenant
  const project = await prisma.project.findFirst({
    where: { id: projectId, tenantId: ctx.tenantId },
  });

  if (!project) {
    throw new Error("Projeto não encontrado.");
  }

  return prisma.projectMember.create({
    data: {
      projectId,
      userId,
      tenantId: ctx.tenantId,
      role,
    },
  });
}
