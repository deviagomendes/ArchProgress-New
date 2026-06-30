"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import {
  acceptInvitationForUser,
  createClientProfileInvitation,
  createInternalUserInvitation,
  revokeInvitation,
} from "../repository/invitation-repository";
import { invitationIdSchema, inviteInternalUserSchema, resendClientInvitationSchema, tokenSchema } from "../schemas";

export type InvitationActionResult = {
  error?: Record<string, string[] | undefined>;
  data?: { inviteUrl?: string };
};

export async function inviteInternalUserAction(
  _prev: InvitationActionResult,
  formData: FormData,
): Promise<InvitationActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const parsed = inviteInternalUserSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const result = await createInternalUserInvitation(ctx, parsed.data);
    revalidatePath("/dashboard/settings");
    return { data: { inviteUrl: result.inviteUrl } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

export async function resendClientInvitationAction(
  _prev: InvitationActionResult,
  formData: FormData,
): Promise<InvitationActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const parsed = resendClientInvitationSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    const result = await createClientProfileInvitation(ctx, parsed.data.clientProfileId);
    revalidatePath("/dashboard/clients");
    return { data: { inviteUrl: result.inviteUrl } };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

export async function revokeInvitationAction(
  _prev: InvitationActionResult,
  formData: FormData,
): Promise<InvitationActionResult> {
  try {
    const ctx = await resolveInternalContext();
    requireInternal(ctx);
    requireRole(ctx, "ADMIN");

    const parsed = invitationIdSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
    }

    await revokeInvitation(ctx, parsed.data.invitationId);
    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/clients");
    return { data: {} };
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }
}

export async function acceptInvitationAction(
  _prev: InvitationActionResult,
  formData: FormData,
): Promise<InvitationActionResult> {
  const parsed = tokenSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    return { error: { ...flattened.fieldErrors, _form: flattened.formErrors } };
  }

  const hdrs = await headers();
  const session = await getSession(hdrs);
  if (!session?.user) {
    return { error: { _form: ["Entre ou crie uma conta com o e-mail convidado para aceitar o convite."] } };
  }

  let target: "/dashboard/projects" | "/portal";
  try {
    const invitation = await acceptInvitationForUser(parsed.data.token, {
      id: session.user.id,
      email: session.user.email,
    });

    target = invitation.type === "INTERNAL" ? "/dashboard/projects" : "/portal";
  } catch (e) {
    return { error: { _form: [(e as Error).message] } };
  }

  redirect(target);
}
