"use server";

import { headers } from "next/headers";

import type { Prisma } from "@prisma/client";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type WorkspaceResult = {
  error?: string;
  data?: { tenantId: string };
};

/**
 * Server Action: create initial Tenant + ADMIN Membership for the current user.
 *
 * Called after a successful sign-up. Uses server-side session only.
 * If the user already has an active membership, this is a safe no-op.
 */
export async function createInitialWorkspaceAction(
  _prev: WorkspaceResult | null,
  formData: FormData,
): Promise<WorkspaceResult> {
  try {
    const hdrs = await headers();
    const session = await getSession(hdrs);

    if (!session?.user) {
      return { error: "Usuário não autenticado." };
    }

    // Check if user already has an active membership
    const existing = await prisma.membership.findFirst({
      where: { userId: session.user.id, active: true },
    });

    if (existing) {
      return { data: { tenantId: existing.tenantId } };
    }

    const company = (formData.get("company") as string) || "Meu Escritório";

    // Generate a unique slug from the company name
    let slug = company
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);

    if (!slug) slug = "escritorio";

    // Ensure slug uniqueness
    let counter = 0;
    let candidateSlug = slug;
    while (await prisma.tenant.findUnique({ where: { slug: candidateSlug } })) {
      counter++;
      candidateSlug = `${slug}-${counter}`;
    }

    // Create tenant and membership in a transaction
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const tenant = await tx.tenant.create({
        data: {
          name: company,
          slug: candidateSlug,
        },
      });

      const membership = await tx.membership.create({
        data: {
          userId: session.user.id,
          tenantId: tenant.id,
          role: "ADMIN",
          active: true,
        },
      });

      return { tenantId: tenant.id, membershipId: membership.id };
    });

    return { data: { tenantId: result.tenantId } };
  } catch (_e) {
    return { error: "Erro ao criar escritório. Tente novamente." };
  }
}
