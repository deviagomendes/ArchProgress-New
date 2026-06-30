"use server";

import { headers } from "next/headers";

import { getPostLoginDestination } from "@/features/auth/queries/get-post-login-destination";
import { getSession } from "@/lib/auth";

export async function resolvePostLoginDestination() {
  const hdrs = await headers();
  const session = await getSession(hdrs);

  if (!session?.user) {
    return "/login";
  }

  return getPostLoginDestination(session.user.id);
}
