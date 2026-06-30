import { afterEach, describe, expect, it } from "vitest";

import {
  assertInvitationCanBeAccepted,
  assertInvitationEmailMatches,
  buildInvitationUrl,
  hashInvitationToken,
  INVITATION_TTL_HOURS,
  invitationExpiresAt,
} from "@/features/invitations/domain/invitation-workflow";

describe("Invitation workflow", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.BETTER_AUTH_URL;
  });

  it("hashes invitation tokens deterministically without exposing the token", () => {
    const token = "invite-token";
    const hash = hashInvitationToken(token);

    expect(hash).toBe(hashInvitationToken(token));
    expect(hash).not.toBe(token);
    expect(hash).toHaveLength(64);
  });

  it("sets expiration from the configured MVP invite ttl", () => {
    const now = new Date("2026-06-27T12:00:00.000Z");
    const expiresAt = invitationExpiresAt(now);

    expect(expiresAt.getTime() - now.getTime()).toBe(INVITATION_TTL_HOURS * 60 * 60 * 1000);
  });

  it("rejects non-pending and expired invitations", () => {
    const now = new Date("2026-06-27T12:00:00.000Z");

    expect(() =>
      assertInvitationCanBeAccepted({ status: "ACCEPTED", expiresAt: invitationExpiresAt(now) }, now),
    ).toThrow("não está mais disponível");
    expect(() => assertInvitationCanBeAccepted({ status: "PENDING", expiresAt: now }, now)).toThrow("expirou");
  });

  it("requires the authenticated user email to match the invitation email", () => {
    expect(() => assertInvitationEmailMatches("Cliente@Exemplo.com", "cliente@exemplo.com")).not.toThrow();
    expect(() => assertInvitationEmailMatches("cliente@exemplo.com", "outro@exemplo.com")).toThrow("outro e-mail");
  });

  it("builds invite urls from public app url without duplicate slashes", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.archprogress.test/";

    expect(buildInvitationUrl("abc123")).toBe("https://app.archprogress.test/invite/abc123");
  });
});
