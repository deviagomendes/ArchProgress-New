import type { AppContext } from "@/lib/tenant/app-context";

/**
 * Test factories for tenant-scoped domain entities.
 *
 * These create plain objects (not DB records) for unit testing.
 * For integration tests, use prisma to seed actual data.
 */

export interface TestTenant {
  id: string;
  name: string;
  slug: string;
}

export interface TestUser {
  id: string;
  name: string;
  email: string;
}

export interface TestMembership {
  id: string;
  userId: string;
  tenantId: string;
  role: "ADMIN" | "MEMBER" | "VIEWER";
  active: boolean;
}

export interface TestClientProfile {
  id: string;
  userId: string;
  tenantId: string;
  status: "ACTIVE" | "INACTIVE" | "INVITED";
  company: string | null;
}

let counter = 0;
const uid = () => `test-id-${++counter}`;

export function createTestTenant(overrides: Partial<TestTenant> = {}): TestTenant {
  return {
    id: uid(),
    name: "Escritório Teste",
    slug: "escritorio-teste",
    ...overrides,
  };
}

export function createTestUser(overrides: Partial<TestUser> = {}): TestUser {
  return {
    id: uid(),
    name: "Usuário Teste",
    email: "teste@exemplo.com",
    ...overrides,
  };
}

export function createTestMembership(overrides: Partial<TestMembership> = {}): TestMembership {
  return {
    id: uid(),
    userId: uid(),
    tenantId: uid(),
    role: "MEMBER",
    active: true,
    ...overrides,
  };
}

export function createTestClientProfile(overrides: Partial<TestClientProfile> = {}): TestClientProfile {
  return {
    id: uid(),
    userId: uid(),
    tenantId: uid(),
    status: "ACTIVE",
    company: "Cliente Exemplo Ltda",
    ...overrides,
  };
}

/**
 * Create an AppContext for testing purposes.
 */
export function createTestAppContext(overrides: Partial<AppContext> = {}): AppContext {
  return {
    userId: uid(),
    tenantId: uid(),
    role: "MEMBER",
    membershipId: uid(),
    clientProfileId: null,
    ...overrides,
  };
}

/**
 * Create two distinct tenants with memberships for cross-tenant isolation tests.
 */
export function createTwoTenantFixtures() {
  const tenantA = createTestTenant({ id: "tenant-a", name: "Construtora A", slug: "construtora-a" });
  const tenantB = createTestTenant({ id: "tenant-b", name: "Construtora B", slug: "construtora-b" });

  const userA = createTestUser({ id: "user-a", name: "João da Silva" });
  const userB = createTestUser({ id: "user-b", name: "Maria Souza" });

  const membershipA = createTestMembership({
    id: "membership-a",
    userId: userA.id,
    tenantId: tenantA.id,
    role: "ADMIN",
  });

  const membershipB = createTestMembership({
    id: "membership-b",
    userId: userB.id,
    tenantId: tenantB.id,
    role: "MEMBER",
  });

  const clientProfileA = createTestClientProfile({
    id: "client-a",
    userId: userB.id,
    tenantId: tenantA.id,
    company: "Cliente da A",
  });

  const ctxA: AppContext = {
    userId: userA.id,
    tenantId: tenantA.id,
    role: "ADMIN",
    membershipId: membershipA.id,
    clientProfileId: null,
  };

  const ctxB: AppContext = {
    userId: userB.id,
    tenantId: tenantB.id,
    role: "MEMBER",
    membershipId: membershipB.id,
    clientProfileId: null,
  };

  return {
    tenants: { a: tenantA, b: tenantB },
    users: { a: userA, b: userB },
    memberships: { a: membershipA, b: membershipB },
    clientProfiles: { a: clientProfileA },
    contexts: { a: ctxA, b: ctxB },
  };
}
