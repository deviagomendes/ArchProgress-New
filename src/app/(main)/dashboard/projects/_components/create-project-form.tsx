"use client";

import { useActionState, useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateProjectResult, createProjectAction } from "@/features/projects/actions/create-project";

import { ProjectFormFields } from "./project-form-fields";
import { buildProjectFormData } from "./project-form-utils";

const initialState: CreateProjectResult = {};

export function CreateProjectForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);

  useEffect(() => {
    if (state?.data && !state.error) {
      setOpen(false);
      router.refresh();
    }
  }, [state, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = buildProjectFormData(new FormData(event.currentTarget));
    formAction(formData);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon /> Novo Projeto
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle>Novo Projeto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <ScrollArea className="max-h-[calc(90vh-8rem)] px-4 py-4">
            <ProjectFormFields errors={state?.error} />
          </ScrollArea>
          <div className="flex items-center justify-end gap-2 border-t bg-muted/50 p-4">
            {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
            {state?.data && !state.error && (
              <p className="mr-auto text-green-600 text-xs">Projeto criado com sucesso!</p>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
