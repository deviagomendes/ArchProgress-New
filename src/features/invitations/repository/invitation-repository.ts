import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { AppContext } from "@/lib/tenant/app-context";

import {
  assertInvitationCanBeAccepted,
  assertInvitationEmailMatches,
  buildInvitationUrl,
  createInvitationToken,
  hashInvitationToken,
  invitationExpiresAt,
} from "../domain/invitation-workflow";

export async function createInternalUserInvitation(
  ctx: AppContext,
  input: { email: string; role: "ADMIN" | "MEMBER" | "VIEWER" },
) {
  const email = input.email.toLowerCase().trim();
  const token = createInvitationToken();
  const invitation = await prisma.invitation.create({
    data: {
      email,
      type: "INTERNAL",
      status: "PENDING",
      role: input.role,
      tokenHash: hashInvitationToken(token),
      expiresAt: invitationExpiresAt(),
      invitedBy: ctx.userId,
      tenantId: ctx.tenantId,
    },
  });

  await logAuditEvent(ctx, {
    action: "invitation.sent",
    entity: "Invitation",
    entityId: invitation.id,
    metadata: { type: "INTERNAL", email, role: input.role },
  });

  return { invitation, inviteUrl: buildInvitationUrl(token) };
}

export async function createClientProfileInvitation(ctx: AppContext, clientProfileId: string) {
  const client = await prisma.clientProfile.findFirst({
    where: { id: clientProfileId, tenantId: ctx.tenantId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado neste escritório.");
  }

  const token = createInvitationToken();
  const invitation = await prisma.invitation.create({
    data: {
      email: client.email,
      type: "CLIENT",
      status: "PENDING",
      role: "VIEWER",
      tokenHash: hashInvitationToken(token),
      expiresAt: invitationExpiresAt(),
      invitedBy: ctx.userId,
      tenantId: ctx.tenantId,
    },
  });

  await logAuditEvent(ctx, {
    action: "invitation.sent",
    entity: "Invitation",
    entityId: invitation.id,
    metadata: { type: "CLIENT", email: client.email, clientProfileId },
  });

  return { invitation, inviteUrl: buildInvitationUrl(token) };
}

export async function revokeInvitation(ctx: AppContext, invitationId: string) {
  const updated = await prisma.invitation.updateMany({
    where: {
      id: invitationId,
      tenantId: ctx.tenantId,
      status: "PENDING",
    },
    data: {
      status: "REVOKED",
      revokedAt: new Date(),
    },
  });

  if (updated.count === 0) {
    throw new Error("Convite pendente não encontrado.");
  }

  await logAuditEvent(ctx, {
    action: "invitation.revoked",
    entity: "Invitation",
    entityId: invitationId,
  });
}

export async function getInvitationPreview(token: string) {
  const tokenHash = hashInvitationToken(token);
  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash },
    include: { tenant: { select: { name: true } } },
  });

  if (!invitation) return null;

  return {
    id: invitation.id,
    email: invitation.email,
    type: invitation.type,
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    tenantName: invitation.tenant.name,
  };
}

export async function acceptInvitationForUser(token: string, user: { id: string; email?: string | null }) {
  const tokenHash = hashInvitationToken(token);
  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash },
  });

  if (!invitation) {
    throw new Error("Convite não encontrado.");
  }

  assertInvitationCanBeAccepted(invitation);
  assertInvitationEmailMatches(invitation.email, user.email);

  return prisma.$transaction(async (tx) => {
    if (invitation.type === "INTERNAL") {
      await tx.membership.upsert({
        where: {
          userId_tenantId: {
            userId: user.id,
            tenantId: invitation.tenantId,
          },
        },
        update: {
          active: true,
          role: invitation.role,
        },
        create: {
          userId: user.id,
          tenantId: invitation.tenantId,
          role: invitation.role,
          active: true,
        },
      });
    } else {
      const client = await tx.clientProfile.findFirst({
        where: {
          tenantId: invitation.tenantId,
          email: invitation.email.toLowerCase(),
        },
      });

      if (client) {
        await tx.clientProfile.update({
          where: { id: client.id },
          data: {
            userId: user.id,
            status: "ACTIVE",
          },
        });
      } else {
        await tx.clientProfile.create({
          data: {
            email: invitation.email.toLowerCase(),
            userId: user.id,
            status: "ACTIVE",
            tenantId: invitation.tenantId,
          },
        });
      }
    }

    const accepted = await tx.invitation.update({
      where: { id: invitation.id },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
        acceptedBy: user.id,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "invitation.accepted",
        entity: "Invitation",
        entityId: invitation.id,
        metadata: { type: invitation.type, email: invitation.email },
        tenantId: invitation.tenantId,
        userId: user.id,
      },
    });

    return accepted;
  });
}

export async function getPendingInvitations(ctx: AppContext) {
  return prisma.invitation.findMany({
    where: {
      tenantId: ctx.tenantId,
      status: "PENDING",
    },
    orderBy: { createdAt: "desc" },
  });
}
