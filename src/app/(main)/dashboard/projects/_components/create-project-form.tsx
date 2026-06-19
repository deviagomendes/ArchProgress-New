"use client";

import { useActionState } from "react";

import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type CreateProjectResult, createProjectAction } from "@/features/projects/actions/create-project";

const initialState: CreateProjectResult = {};

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon /> Novo Projeto
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Projeto</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" name="name" required />
            {state?.error?.name && <p className="text-destructive text-xs">{state.error.name.join(", ")}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Endereço</Label>
            <Input id="address" name="address" />
          </div>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.data && !state.error && <p className="text-green-600 text-xs">Projeto criado com sucesso!</p>}
          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
