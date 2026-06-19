import type { AppContext } from "@/lib/tenant/app-context";

/**
 * Check if the current context has a specific role or higher.
 */
export function hasRole(ctx: AppContext, requiredRole: "ADMIN" | "MEMBER" | "VIEWER"): boolean {
  const hierarchy: Record<string, number> = { ADMIN: 3, MEMBER: 2, VIEWER: 1 };
  const current = hierarchy[ctx.role] ?? 0;
  const required = hierarchy[requiredRole] ?? 0;
  return current >= required;
}

/**
 * Guard: deny access if the caller is a client (no membership).
 * Intended for internal / administrative routes.
 */
export function requireInternal(ctx: AppContext): void {
  if (!ctx.tenantId || ctx.membershipId == null) {
    throw new Error("Acesso negado: rota disponível apenas para usuários internos.");
  }
}

/**
 * Guard: deny access if the caller is an internal user without a client profile.
 * Intended for portal routes.
 */
export function requireClient(ctx: AppContext): void {
  if (!ctx.tenantId || ctx.clientProfileId == null) {
    throw new Error("Acesso negado: rota disponível apenas para clientes.");
  }
}

/**
 * Assert that the context has at least the given role.
 */
export function requireRole(ctx: AppContext, requiredRole: "ADMIN" | "MEMBER" | "VIEWER"): void {
  if (!hasRole(ctx, requiredRole)) {
    throw new Error(`Acesso negado: papel ${requiredRole} ou superior é necessário.`);
  }
}
