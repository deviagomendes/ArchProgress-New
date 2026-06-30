import { createHash, randomBytes } from "node:crypto";

export const INVITATION_TTL_HOURS = 72;

export function createInvitationToken() {
  return randomBytes(32).toString("base64url");
}

export function hashInvitationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function invitationExpiresAt(now = new Date()) {
  return new Date(now.getTime() + INVITATION_TTL_HOURS * 60 * 60 * 1000);
}

export function buildInvitationUrl(token: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  return `${baseUrl.replace(/\/$/, "")}/invite/${token}`;
}

export function assertInvitationEmailMatches(invitationEmail: string, userEmail: string | null | undefined) {
  if (!userEmail || invitationEmail.toLowerCase() !== userEmail.toLowerCase()) {
    throw new Error("Este convite pertence a outro e-mail.");
  }
}

export function assertInvitationCanBeAccepted(invitation: { status: string; expiresAt: Date }, now = new Date()) {
  if (invitation.status !== "PENDING") {
    throw new Error("Este convite não está mais disponível.");
  }

  if (invitation.expiresAt.getTime() <= now.getTime()) {
    throw new Error("Este convite expirou.");
  }
}
