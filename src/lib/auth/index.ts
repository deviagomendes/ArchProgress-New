import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/db";

/**
 * Better Auth server instance.
 * This is the single source of truth for authentication across the app.
 * Both internal users and clients authenticate through the same core.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [nextCookies()],
  // Future: add social providers, magic links, etc. here
  // All authentication flows must pass through this instance.
  trustedOrigins: process.env.BETTER_AUTH_TRUST_HOST
    ? [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"]
    : undefined,
});

/**
 * Server-side helpers to get the current session and user.
 * These are re-exported for convenience — always use instead of calling auth.api directly.
 */
export async function getSession(headers: Headers) {
  return auth.api.getSession({ headers });
}

export async function getCurrentUser(headers: Headers) {
  const session = await getSession(headers);
  return session?.user ?? null;
}
