import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/**
 * Better Auth Route Handler for Next.js App Router.
 * Handles all authentication endpoints under /api/auth/*.
 */
export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(auth);
