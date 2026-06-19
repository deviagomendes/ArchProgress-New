/**
 * Tenant resolution helpers.
 *
 * All tenant context MUST be resolved server-side from session + DB.
 * Never accept tenantId from the frontend as authority.
 */

export type { AppContext } from "./app-context";
export { getTenantById, getTenantBySlug } from "./queries";
export { resolveInternalContext, resolvePortalContext } from "./resolve-context";
