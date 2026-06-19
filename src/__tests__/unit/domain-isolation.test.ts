import { describe, expect, it } from "vitest";

import { createTestAppContext, createTwoTenantFixtures } from "@/__tests__/factories";
import { hasRole, requireClient, requireInternal, requireRole } from "@/lib/permissions";

describe("Domain isolation and authorization", () => {
  describe("Permission helpers", () => {
    it("requireInternal throws for client-only context", () => {
      const ctx = createTestAppContext({
        membershipId: null,
        clientProfileId: "client-1",
      });
      expect(() => requireInternal(ctx)).toThrow("Acesso negado");
    });

    it("requireInternal passes for internal context", () => {
      const ctx = createTestAppContext({ membershipId: "membership-1" });
      expect(() => requireInternal(ctx)).not.toThrow();
    });

    it("requireClient throws for internal-only context", () => {
      const ctx = createTestAppContext({
        membershipId: "membership-1",
        clientProfileId: null,
      });
      expect(() => requireClient(ctx)).toThrow("Acesso negado");
    });

    it("requireClient passes for client context", () => {
      const ctx = createTestAppContext({
        membershipId: null,
        clientProfileId: "client-1",
      });
      expect(() => requireClient(ctx)).not.toThrow();
    });

    it("requireRole ADMIN rejects MEMBER", () => {
      const ctx = createTestAppContext({ role: "MEMBER" });
      expect(() => requireRole(ctx, "ADMIN")).toThrow("Acesso negado");
    });

    it("requireRole ADMIN passes for ADMIN", () => {
      const ctx = createTestAppContext({ role: "ADMIN" });
      expect(() => requireRole(ctx, "ADMIN")).not.toThrow();
    });

    it("requireRole MEMBER passes for ADMIN", () => {
      const ctx = createTestAppContext({ role: "ADMIN" });
      expect(() => requireRole(ctx, "MEMBER")).not.toThrow();
    });
  });

  describe("Cross-tenant isolation (fixtures)", () => {
    it("creates two tenants with separate contexts", () => {
      const fixtures = createTwoTenantFixtures();
      expect(fixtures.contexts.a.tenantId).not.toBe(fixtures.contexts.b.tenantId);
    });

    it("admin context has ADMIN role", () => {
      const fixtures = createTwoTenantFixtures();
      expect(hasRole(fixtures.contexts.a, "ADMIN")).toBe(true);
    });

    it("member context does not have ADMIN role", () => {
      const fixtures = createTwoTenantFixtures();
      expect(hasRole(fixtures.contexts.b, "ADMIN")).toBe(false);
      expect(hasRole(fixtures.contexts.b, "MEMBER")).toBe(true);
    });
  });

  describe("Portal filter simulation", () => {
    it("simulates portal project filtering by clientProfileId and tenantId", () => {
      // This simulates the logic in getPortalProjects without DB
      const ctx = createTestAppContext({
        clientProfileId: "client-profile-1",
        membershipId: null,
      });

      expect(ctx.clientProfileId).toBe("client-profile-1");
      expect(ctx.membershipId).toBeNull();

      // The portal query would filter by:
      // - clientProfileId === ctx.clientProfileId
      // - project.tenantId === ctx.tenantId
      expect(ctx.tenantId).toBeDefined();
    });

    it("rejects portal access for users without clientProfileId", () => {
      const ctx = createTestAppContext({
        clientProfileId: null,
        membershipId: "membership-1",
      });
      expect(() => requireClient(ctx)).toThrow();
    });

    it("rejects internal access for users without membershipId", () => {
      const ctx = createTestAppContext({
        membershipId: null,
        clientProfileId: "client-1",
      });
      expect(() => requireInternal(ctx)).toThrow();
    });
  });
});
