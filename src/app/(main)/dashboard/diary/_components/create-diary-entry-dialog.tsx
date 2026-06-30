"use client";

import * as React from "react";
import { useActionState } from "react";

import { PlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createDiaryEntryAction, type DiaryEntryActionResult } from "@/features/diary/actions";

interface Props {
  projects: {
    id: string;
    name: string;
    stages: { id: string; name: string }[];
  }[];
}

const TAG_LABELS: Record<string, string> = {
  progress: "Progresso",
  problem: "Problema/Imprevisto",
  decision: "Decisão",
  change: "Alteração de Projeto",
  visit: "Visita Técnica",
  general: "Geral",
};

export function CreateDiaryEntryDialog({ projects }: Props) {
  const [open, setOpen] = React.useState(false);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>("");

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const stages = selectedProject?.stages ?? [];

  const [state, formAction, pending] = useActionState(async (prev: DiaryEntryActionResult, formData: FormData) => {
    const res = await createDiaryEntryAction(prev, formData);
    if (res.success) {
      setOpen(false);
      toast.success("Diário de obra registrado com sucesso!");
      window.location.reload();
    } else if (res.error?._form) {
      toast.error(res.error._form.join(", "));
    }
    return res;
  }, {});

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="mr-1 size-4" /> Novo Registro
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo Registro de Diário</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectId">Projeto</Label>
            <Select name="projectId" required value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o projeto" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stageId">Etapa Relacionada (Opcional)</Label>
              <Select name="stageId" disabled={!selectedProjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a etapa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {stages.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag">Categoria (Tag)</Label>
              <Select name="tag" defaultValue="general">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(TAG_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Título do Registro</Label>
            <Input id="title" name="title" required placeholder="Ex: Concretagem da laje finalizada" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Relato do Diário</Label>
            <Textarea id="content" name="content" rows={4} placeholder="Descreva o que ocorreu hoje na obra..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="visibility">Visibilidade</Label>
              <Select name="visibility" defaultValue="INTERNAL">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INTERNAL">Apenas Escritório (Interno)</SelectItem>
                  <SelectItem value="CLIENT">Disponibilizar no Portal do Cliente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="files">Fotos da Obra</Label>
              <Input id="files" name="files" type="file" multiple accept="image/*" className="cursor-pointer text-xs" />
            </div>
          </div>

          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Registrando e enviando fotos..." : "Salvar Registro"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
