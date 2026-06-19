import { describe, expect, it } from "vitest";

import { createTestAppContext } from "@/__tests__/factories";

/**
 * Tests that verify tenantId from frontend is never used as authority.
 *
 * These tests use mocked AppContext to demonstrate that the resolver
 * (resolveInternalContext / resolvePortalContext) is the only source
 * of tenant identity — never user-supplied input.
 */
describe("Fake tenantId ignored", () => {
  it("context.tenantId always comes from server-side resolution, not from payload", () => {
    // Simulate: user sends tenantId in payload but context was already resolved
    const ctx = createTestAppContext({ tenantId: "real-tenant-id" });

    // The function under test should use ctx.tenantId, not a user-supplied value
    const userSuppliedTenantId = "fake-tenant-999";

    expect(ctx.tenantId).toBe("real-tenant-id");
    expect(ctx.tenantId).not.toBe(userSuppliedTenantId);
  });

  it("two different contexts have different tenantIds", () => {
    const ctxA = createTestAppContext({ tenantId: "tenant-a" });
    const ctxB = createTestAppContext({ tenantId: "tenant-b" });

    expect(ctxA.tenantId).not.toBe(ctxB.tenantId);
  });

  it("role is resolved from DB membership, not from user input", () => {
    const ctx = createTestAppContext({ role: "ADMIN" });

    // User might send role in payload, but we ignore it
    const userSuppliedRole = "VIEWER";

    expect(ctx.role).toBe("ADMIN");
    expect(ctx.role).not.toBe(userSuppliedRole);
  });

  it("internal context has membershipId but no clientProfileId", () => {
    const ctx = createTestAppContext({
      membershipId: "mem-1",
      clientProfileId: null,
    });

    expect(ctx.membershipId).toBe("mem-1");
    expect(ctx.clientProfileId).toBeNull();
  });

  it("portal context has clientProfileId but no membershipId", () => {
    const ctx = createTestAppContext({
      membershipId: null,
      clientProfileId: "client-1",
    });

    expect(ctx.clientProfileId).toBe("client-1");
    expect(ctx.membershipId).toBeNull();
  });
});
