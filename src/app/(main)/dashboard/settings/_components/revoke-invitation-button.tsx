"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { type InvitationActionResult, revokeInvitationAction } from "@/features/invitations/actions";

const initialState: InvitationActionResult = {};

export function RevokeInvitationButton({ invitationId }: { invitationId: string }) {
  const [state, formAction, pending] = useActionState(revokeInvitationAction, initialState);

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="invitationId" value={invitationId} />
      {state.error?._form && <span className="text-destructive text-xs">{state.error._form.join(", ")}</span>}
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        {pending ? "Revogando..." : "Revogar"}
      </Button>
    </form>
  );
}
