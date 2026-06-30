"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { acceptInvitationAction, type InvitationActionResult } from "@/features/invitations/actions";

const initialState: InvitationActionResult = {};

export function AcceptInviteForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(acceptInvitationAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      {state.error?._form && <p className="text-destructive text-sm">{state.error._form.join(", ")}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Aceitando..." : "Aceitar convite"}
      </Button>
    </form>
  );
}
