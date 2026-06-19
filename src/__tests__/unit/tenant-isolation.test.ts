import { describe, expect, it } from "vitest";

import { createTestAppContext, createTwoTenantFixtures } from "@/__tests__/factories";
import { hasRole, requireClient, requireInternal } from "@/lib/permissions";

/**
 * Tenant isolation tests.
 *
 * These tests validate that tenant-scoped logic correctly isolates data
 * between tenants. They use mocked data (no real DB) to verify the
 * guardrail patterns.
 */
describe("Tenant isolation", () => {
  describe("Fixtures", () => {
    it("creates two distinct tenants with separate contexts", () => {
      const fixtures = createTwoTenantFixtures();

      expect(fixtures.tenants.a.id).toBe("tenant-a");
      expect(fixtures.tenants.b.id).toBe("tenant-b");
      expect(fixtures.tenants.a.id).not.toBe(fixtures.tenants.b.id);

      expect(fixtures.contexts.a.tenantId).toBe("tenant-a");
      expect(fixtures.contexts.b.tenantId).toBe("tenant-b");
    });

    it("each user has a membership in only their own tenant", () => {
      const fixtures = createTwoTenantFixtures();

      expect(fixtures.memberships.a.userId).toBe(fixtures.users.a.id);
      expect(fixtures.memberships.a.tenantId).toBe("tenant-a");

      expect(fixtures.memberships.b.userId).toBe(fixtures.users.b.id);
      expect(fixtures.memberships.b.tenantId).toBe("tenant-b");
    });
  });

  describe("Context role isolation", () => {
    it("ADMIN has ADMIN role", () => {
      const ctx = createTestAppContext({ role: "ADMIN" });
      expect(hasRole(ctx, "ADMIN")).toBe(true);
      expect(hasRole(ctx, "MEMBER")).toBe(true);
      expect(hasRole(ctx, "VIEWER")).toBe(true);
    });

    it("MEMBER does not have ADMIN role", () => {
      const ctx = createTestAppContext({ role: "MEMBER" });
      expect(hasRole(ctx, "ADMIN")).toBe(false);
      expect(hasRole(ctx, "MEMBER")).toBe(true);
    });

    it("VIEWER only has VIEWER role", () => {
      const ctx = createTestAppContext({ role: "VIEWER" });
      expect(hasRole(ctx, "ADMIN")).toBe(false);
      expect(hasRole(ctx, "MEMBER")).toBe(false);
      expect(hasRole(ctx, "VIEWER")).toBe(true);
    });
  });

  describe("Access guards", () => {
    it("requireInternal passes for internal context", () => {
      const ctx = createTestAppContext({ membershipId: "membership-1" });
      expect(() => requireInternal(ctx)).not.toThrow();
    });

    it("requireInternal throws for client context", () => {
      const ctx = createTestAppContext({
        membershipId: null,
        clientProfileId: "client-1",
      });
      expect(() => requireInternal(ctx)).toThrow();
    });

    it("requireClient passes for client context", () => {
      const ctx = createTestAppContext({
        membershipId: null,
        clientProfileId: "client-1",
      });
      expect(() => requireClient(ctx)).not.toThrow();
    });

    it("requireClient throws for internal context", () => {
      const ctx = createTestAppContext({
        membershipId: "membership-1",
        clientProfileId: null,
      });
      expect(() => requireClient(ctx)).toThrow();
    });
  });
});
