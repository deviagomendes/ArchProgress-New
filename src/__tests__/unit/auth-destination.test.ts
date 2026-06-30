import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  clientProfile: {
    findFirst: vi.fn(),
  },
  membership: {
    findFirst: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: prismaMock,
}));

import { getPostLoginDestination } from "@/features/auth/queries/get-post-login-destination";

describe("Post-login destination", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends internal users to the dashboard", async () => {
    prismaMock.membership.findFirst.mockResolvedValue({ id: "membership-a" });

    await expect(getPostLoginDestination("user-internal")).resolves.toBe("/dashboard/projects");
    expect(prismaMock.clientProfile.findFirst).not.toHaveBeenCalled();
  });

  it("sends active clients to the portal when they have no membership", async () => {
    prismaMock.membership.findFirst.mockResolvedValue(null);
    prismaMock.clientProfile.findFirst.mockResolvedValue({ id: "client-a" });

    await expect(getPostLoginDestination("user-client")).resolves.toBe("/portal");
  });

  it("sends users without active links to unauthorized", async () => {
    prismaMock.membership.findFirst.mockResolvedValue(null);
    prismaMock.clientProfile.findFirst.mockResolvedValue(null);

    await expect(getPostLoginDestination("user-without-link")).resolves.toBe("/unauthorized");
  });
});
