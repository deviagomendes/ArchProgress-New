/**
 * Application context resolved server-side for every authenticated request.
 *
 * This is the single source of truth for who is making the request and
 * under which tenant they are operating. Never accept tenantId or role
 * from the frontend as authority — always resolve from session + DB.
 */
export interface AppContext {
  /** Authenticated user ID (from Better Auth session). */
  userId: string;
  /** Resolved tenant ID. Never from frontend input. */
  tenantId: string;
  /** User's role within the tenant (from Membership). */
  role: "ADMIN" | "MEMBER" | "VIEWER";
  /** Membership ID if the user is an internal member. */
  membershipId: string | null;
  /** Client profile ID if the user is a client. */
  clientProfileId: string | null;
}
