"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type InvitationActionResult, inviteInternalUserAction } from "@/features/invitations/actions";

const initialState: InvitationActionResult = {};

export function InviteInternalUserForm() {
  const [state, formAction, pending] = useActionState(inviteInternalUserAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto]">
      <div className="space-y-2">
        <Label htmlFor="invite-email">E-mail</Label>
        <Input id="invite-email" name="email" type="email" placeholder="colaborador@exemplo.com" />
        {state.error?.email && <p className="text-destructive text-xs">{state.error.email.join(", ")}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="invite-role">Papel</Label>
        <Select name="role" defaultValue="MEMBER">
          <SelectTrigger id="invite-role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="MEMBER">Membro</SelectItem>
            <SelectItem value="VIEWER">Leitor</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Gerando..." : "Convidar"}
        </Button>
      </div>
      {state.error?._form && <p className="text-destructive text-xs sm:col-span-3">{state.error._form.join(", ")}</p>}
      {state.data?.inviteUrl && (
        <div className="rounded-md border bg-muted/40 p-3 text-xs sm:col-span-3">
          <p className="font-medium">Link de convite gerado</p>
          <p className="mt-1 break-all text-muted-foreground">{state.data.inviteUrl}</p>
        </div>
      )}
    </form>
  );
}
