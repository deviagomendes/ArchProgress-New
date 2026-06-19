"use client";

import { useActionState } from "react";

import { Building2, ClipboardList, PlusIcon, Trash2Icon, UserPlusIcon, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { linkClientToProjectAction } from "@/features/clients/actions/link-client-project";
import { revokeClientAccessAction } from "@/features/clients/actions/revoke-client-access";
import type { LinkedClientDTO, ProjectDetailDTO } from "@/features/projects/types";
import { type CreateStageResult, createStageAction } from "@/features/stages/actions/create-stage";
import { type UpdateStageStatusResult, updateStageStatusAction } from "@/features/stages/actions/update-stage-status";
import { cn } from "@/lib/utils";

const STAGE_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Não iniciada",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  BLOCKED: "Bloqueada",
};

const STAGE_STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  NOT_STARTED: "outline",
  IN_PROGRESS: "default",
  COMPLETED: "secondary",
  BLOCKED: "destructive",
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Ativo",
  COMPLETED: "Concluído",
  PAUSED: "Pausado",
  CANCELLED: "Cancelado",
};

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  ACTIVE: "default",
  COMPLETED: "secondary",
  PAUSED: "outline",
  CANCELLED: "destructive",
};

interface Props {
  project: ProjectDetailDTO;
}

export function ProjectDetail({ project }: Props) {
  const completedStages = project.stages.filter((s) => s.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground text-sm">{project.description ?? "Sem descrição"}</p>
        </div>
        <Badge variant={STATUS_VARIANTS[project.status] ?? "outline"}>
          {STATUS_LABELS[project.status] ?? project.status}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progresso geral</CardDescription>
            <CardAction>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Building2 className="size-4" />
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{project.progress}%</div>
            <Progress value={project.progress} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Etapas</CardDescription>
            <CardAction>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <ClipboardList className="size-4" />
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">
              {completedStages} <span className="text-muted-foreground text-sm">/ {project.stages.length}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Clientes vinculados</CardDescription>
            <CardAction>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Users className="size-4" />
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">
              {project.linkedClients.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Linked Clients */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Clientes Vinculados</CardTitle>
              <LinkClientDialog projectId={project.id} />
            </div>
          </CardHeader>
          <CardContent>
            {project.linkedClients.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum cliente vinculado a este projeto.</p>
            ) : (
              <div className="space-y-2">
                {project.linkedClients.map((client) => (
                  <LinkedClientRow key={client.id} client={client} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stages */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Etapas</CardTitle>
              <CreateStageDialog projectId={project.id} />
            </div>
          </CardHeader>
          <CardContent>
            {project.stages.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhuma etapa cadastrada.</p>
            ) : (
              <div className="space-y-3">
                {project.stages.map((stage) => (
                  <StageCard key={stage.id} stage={stage} projectId={project.id} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LinkedClientRow({ client }: { client: LinkedClientDTO }) {
  const [, formAction] = useActionState(revokeClientAccessAction, {});
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div>
        <p className="font-medium text-sm">{client.clientName}</p>
        <p className="text-muted-foreground text-xs">{client.clientEmail}</p>
        {client.company && <p className="text-muted-foreground text-xs">{client.company}</p>}
      </div>
      <form action={formAction}>
        <input type="hidden" name="accessId" value={client.id} />
        <Button type="submit" variant="ghost" size="icon-sm">
          <Trash2Icon className="size-4 text-destructive" />
        </Button>
      </form>
    </div>
  );
}

function LinkClientDialog({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(linkClientToProjectAction, {});

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlusIcon /> Vincular Cliente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vincular Cliente</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="projectId" value={projectId} />
          <div className="space-y-2">
            <Label htmlFor="clientProfileId">ID do Cliente</Label>
            <Input id="clientProfileId" name="clientProfileId" required placeholder="ID do perfil do cliente" />
          </div>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.data && <p className="text-green-600 text-xs">Cliente vinculado com sucesso!</p>}
          <Button type="submit" disabled={pending}>
            {pending ? "Vinculando..." : "Vincular"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreateStageDialog({ projectId }: { projectId: string }) {
  const [, formAction] = useActionState(
    async (_prev: CreateStageResult, formData: FormData) => createStageAction(projectId, _prev, formData),
    {},
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <PlusIcon /> Nova Etapa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova Etapa</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input id="description" name="description" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="order">Ordem</Label>
            <Input id="order" name="order" type="number" defaultValue="0" />
          </div>
          <Button type="submit">Salvar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import {
  createChecklistItemAction,
  deleteChecklistItemAction,
  toggleChecklistItemAction,
} from "@/features/stages/actions/checklist-actions";

function StageCard({ stage, projectId }: { stage: ProjectDetailDTO["stages"][number]; projectId: string }) {
  const [, formAction] = useActionState(
    async (_prev: UpdateStageStatusResult, formData: FormData) => updateStageStatusAction(stage.id, _prev, formData),
    {},
  );

  const [, addChecklistItemAction] = useActionState(
    async (_prev: any, formData: FormData) => createChecklistItemAction(projectId, _prev, formData),
    {},
  );

  return (
    <div className="rounded-lg border p-4 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-sm">{stage.name}</p>
          {stage.description && <p className="text-muted-foreground text-xs">{stage.description}</p>}
        </div>
        <Badge variant={STAGE_STATUS_VARIANTS[stage.status] ?? "outline"}>
          {STAGE_STATUS_LABELS[stage.status] ?? stage.status}
        </Badge>
      </div>

      {/* Checklist items */}
      <div className="space-y-2 border-t pt-3">
        <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">Checklist</p>

        {stage.checklistItems.length === 0 ? (
          <p className="text-muted-foreground text-xs italic">Nenhum item adicionado.</p>
        ) : (
          <div className="space-y-1.5">
            {stage.checklistItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 group">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`item-${item.id}`}
                    checked={item.checked}
                    onCheckedChange={async (checked) => {
                      await toggleChecklistItemAction(projectId, item.id, Boolean(checked));
                    }}
                  />
                  <label
                    htmlFor={`item-${item.id}`}
                    className={cn(
                      "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                      item.checked && "line-through text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </label>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={async () => {
                    await deleteChecklistItemAction(projectId, item.id);
                  }}
                >
                  <Trash2Icon className="size-3.5 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Quick add checklist item */}
        <form action={addChecklistItemAction} className="flex items-center gap-2 mt-2">
          <input type="hidden" name="stageId" value={stage.id} />
          <Input name="label" placeholder="Novo item..." required className="h-8 text-xs" />
          <Button type="submit" size="xs" variant="secondary">
            <PlusIcon className="size-3" /> Adicionar
          </Button>
        </form>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t">
        <form action={formAction} className="flex items-center gap-2 w-full justify-between">
          <Select name="status" defaultValue={stage.status}>
            <SelectTrigger id={`status-${stage.id}`} size="sm" className="w-full max-w-44 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="NOT_STARTED">Não iniciada</SelectItem>
                <SelectItem value="IN_PROGRESS">Em andamento</SelectItem>
                <SelectItem value="COMPLETED">Concluída</SelectItem>
                <SelectItem value="BLOCKED">Bloqueada</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button type="submit" size="xs" variant="outline" className="h-8">
            Atualizar Status
          </Button>
        </form>
      </div>
    </div>
  );
}
