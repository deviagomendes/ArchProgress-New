import type { PrismaClient } from "@prisma/client";

import {
  buildInvitationUrl,
  createInvitationToken,
  hashInvitationToken,
  invitationExpiresAt,
} from "@/features/invitations/domain/invitation-workflow";
import { logAuditEvent } from "@/lib/audit";
import type { AppContext } from "@/lib/tenant/app-context";

export type ClientInvitationInput = {
  email: string;
  name: string;
  company?: string | null;
  phone?: string | null;
};

type ClientInvitationPrisma = Pick<PrismaClient, "user" | "clientProfile">;
type ClientInvitationPrismaWithInvite = Pick<PrismaClient, "$transaction" | "clientProfile" | "invitation">;

export async function createClientInvitation(
  prisma: ClientInvitationPrismaWithInvite,
  ctx: AppContext,
  input: ClientInvitationInput,
) {
  const email = input.email.toLowerCase().trim();

  const existing = await prisma.clientProfile.findFirst({
    where: { email, tenantId: ctx.tenantId },
  });

  if (existing) {
    throw new Error("Este usuário já é cliente deste escritório.");
  }

  const token = createInvitationToken();
  const { client, invitation } = await prisma.$transaction(async (tx) => {
    const client = await tx.clientProfile.create({
      data: {
        email,
        name: input.name,
        company: input.company ?? null,
        phone: input.phone ?? null,
        status: "INVITED",
        tenantId: ctx.tenantId,
      },
    });

    const invitation = await tx.invitation.create({
      data: {
        email,
        type: "CLIENT",
        status: "PENDING",
        role: "VIEWER",
        tokenHash: hashInvitationToken(token),
        expiresAt: invitationExpiresAt(),
        invitedBy: ctx.userId,
        tenantId: ctx.tenantId,
      },
    });

    return { client, invitation };
  });

  await logAuditEvent(ctx, {
    action: "invitation.sent",
    entity: "Invitation",
    entityId: invitation.id,
    metadata: { type: "CLIENT", email, clientProfileId: client.id },
  });

  return {
    client,
    inviteUrl: buildInvitationUrl(token),
  };
}

export async function createClientRecord(
  prisma: ClientInvitationPrisma,
  ctx: AppContext,
  data: { userId: string; email: string; name?: string | null; company?: string | null; phone?: string | null },
) {
  return prisma.clientProfile.create({
    data: {
      userId: data.userId,
      email: data.email.toLowerCase().trim(),
      name: data.name ?? null,
      company: data.company ?? null,
      phone: data.phone ?? null,
      status: "ACTIVE",
      tenantId: ctx.tenantId,
    },
  });
}
