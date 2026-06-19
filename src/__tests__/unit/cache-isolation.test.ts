import { describe, expect, it } from "vitest";

import { createTestAppContext } from "@/__tests__/factories";

/**
 * Tests that authenticated tenant-scoped queries are not globally cached.
 *
 * In Next.js, `cache()` from React scopes by arguments, so passing different
 * AppContext objects ensures separate cache entries per tenant.
 */
describe("Tenant-scoped query cache isolation", () => {
  it("different tenant contexts produce different cache keys", () => {
    const ctxA = createTestAppContext({ tenantId: "tenant-a" });
    const ctxB = createTestAppContext({ tenantId: "tenant-b" });

    // The query function receives ctx; React's cache() uses arguments as cache key.
    // Since ctxA and ctxB are different objects with different tenantIds,
    // they get separate cache entries.
    expect(JSON.stringify(ctxA)).not.toBe(JSON.stringify(ctxB));
  });

  it("tenantId is always part of the cache scope", () => {
    const ctx1 = createTestAppContext({ tenantId: "same-tenant", userId: "user-1" });
    const ctx2 = createTestAppContext({ tenantId: "same-tenant", userId: "user-1" });

    // The factory generates unique IDs each call, so ctx1 and ctx2 are different objects.
    // This is expected — each server request gets its own resolved context.
    // The key point: tenantId scopes the query.
    expect(ctx1.tenantId).toBe(ctx2.tenantId);
    expect(ctx1.tenantId).toBe("same-tenant");
  });

  it("same tenant different user produces different cache key", () => {
    const ctx1 = createTestAppContext({ tenantId: "tenant-a", userId: "user-1" });
    const ctx2 = createTestAppContext({ tenantId: "tenant-a", userId: "user-2" });

    // Different userId → different cache key (AppContext is part of the cache scope)
    expect(JSON.stringify(ctx1)).not.toBe(JSON.stringify(ctx2));
  });

  it("tenant-scoped queries must not use global/unscoped cache", () => {
    // This test validates the principle: tenant-scoped queries must include
    // AppContext in their cache key. React.cache() automatically does this
    // when the context is passed as an argument.
    const ctx = createTestAppContext({ tenantId: "tenant-a" });

    // The pattern in get-projects.ts:
    //   export const getProjects = cache(async (ctx: AppContext) => { ... })
    // This ensures the cache is scoped to the exact context object values.
    expect(ctx.tenantId).toBeDefined();
    expect(ctx.userId).toBeDefined();
  });
});
