import { prisma } from "@/lib/db";

/**
 * Resolve a tenant by its slug.
 * This is the only way to look up a tenant from a URL segment.
 * Never accept tenantId from the frontend as authority.
 */
export async function getTenantBySlug(slug: string) {
  return prisma.tenant.findUnique({
    where: { slug },
  });
}

export async function getTenantById(id: string) {
  return prisma.tenant.findUnique({
    where: { id },
  });
}
