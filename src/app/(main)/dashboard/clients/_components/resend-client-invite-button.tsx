"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { type InvitationActionResult, resendClientInvitationAction } from "@/features/invitations/actions";

const initialState: InvitationActionResult = {};

export function ResendClientInviteButton({ clientProfileId }: { clientProfileId: string }) {
  const [state, formAction, pending] = useActionState(resendClientInvitationAction, initialState);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="clientProfileId" value={clientProfileId} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending} className="h-7 w-full justify-start px-2">
        {pending ? "Gerando..." : "Reenviar convite"}
      </Button>
      {state.data?.inviteUrl && (
        <p className="max-w-64 break-all px-2 text-muted-foreground text-xs">{state.data.inviteUrl}</p>
      )}
      {state.error?._form && <p className="px-2 text-destructive text-xs">{state.error._form.join(", ")}</p>}
    </form>
  );
}
