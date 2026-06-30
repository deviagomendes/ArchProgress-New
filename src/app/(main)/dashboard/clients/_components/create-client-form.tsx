"use client";

import { useActionState } from "react";

import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type CreateClientResult, createClientAction } from "@/features/clients/actions/create-client";

const initialState: CreateClientResult = {};

export function CreateClientForm() {
  const [state, formAction, pending] = useActionState(createClientAction, initialState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon /> Novo Cliente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Cliente</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" name="name" required />
            {state?.error?.name && <p className="text-destructive text-xs">{state.error.name.join(", ")}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" required />
            {state?.error?.email && <p className="text-destructive text-xs">{state.error.email.join(", ")}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Empresa</Label>
            <Input id="company" name="company" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input id="phone" name="phone" />
          </div>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.data && !state.error && (
            <div className="rounded-md border bg-muted/40 p-3 text-xs">
              <p className="font-medium text-emerald-600">Cliente cadastrado e convite gerado.</p>
              <p className="mt-1 break-all text-muted-foreground">{state.data.inviteUrl}</p>
            </div>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
