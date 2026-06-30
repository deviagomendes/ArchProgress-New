"use client";

import { useActionState, useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  AlertTriangle,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardList,
  DollarSign,
  ExternalLink,
  FileText,
  MapPin,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  Upload,
  UserPlusIcon,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { linkClientToProjectAction } from "@/features/clients/actions/link-client-project";
import { revokeClientAccessAction } from "@/features/clients/actions/revoke-client-access";
import { createDiaryEntryAction, type DiaryEntryActionResult } from "@/features/diary/actions";
import { deleteProjectFileAction, type FileActionResult, uploadProjectFileAction } from "@/features/files/actions";
import { createIssueAction, type IssueActionResult, updateIssueStatusAction } from "@/features/issues/actions";
import { type UpdateProjectResult, updateProjectAction } from "@/features/projects/actions/update-project";
import type { LinkedClientDTO, ProjectDetailDTO } from "@/features/projects/types";
import {
  type ChecklistActionResult,
  createChecklistItemAction,
  deleteChecklistItemAction,
  toggleChecklistItemAction,
} from "@/features/stages/actions/checklist-actions";
import { type CreateStageResult, createStageAction } from "@/features/stages/actions/create-stage";
import { type UpdateStageStatusResult, updateStageStatusAction } from "@/features/stages/actions/update-stage-status";
import { cn } from "@/lib/utils";

import { ProjectFormFields } from "../../_components/project-form-fields";
import { buildProjectFormData } from "../../_components/project-form-utils";
import {
  formatAddressFull,
  formatCurrencyBRL,
  formatDateBR,
  formatProjectTypeLabel,
} from "../../_components/project-utils";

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
  DRAFT: "Rascunho",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  PAUSED: "Pausado",
  CANCELLED: "Cancelado",
};

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  DRAFT: "outline",
  IN_PROGRESS: "default",
  COMPLETED: "secondary",
  PAUSED: "outline",
  CANCELLED: "destructive",
};

const ISSUE_STATUS_LABELS: Record<string, string> = {
  OPEN: "Aberta",
  IN_PROGRESS: "Em andamento",
  RESOLVED: "Resolvida",
  CANCELLED: "Cancelada",
};

const ISSUE_STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  OPEN: "outline",
  IN_PROGRESS: "default",
  RESOLVED: "secondary",
  CANCELLED: "outline",
};

const ISSUE_SEVERITY_LABELS: Record<string, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
  CRITICAL: "Crítica",
};

const ISSUE_SEVERITY_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  LOW: "outline",
  MEDIUM: "secondary",
  HIGH: "default",
  CRITICAL: "destructive",
};

const VISIBILITY_LABELS: Record<string, string> = {
  INTERNAL: "Interno",
  CLIENT: "Portal",
  PUBLIC: "Público",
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
        <div className="flex items-center gap-2">
          <EditProjectDialog project={project} />
          <Badge variant={STATUS_VARIANTS[project.status] ?? "outline"}>
            {STATUS_LABELS[project.status] ?? project.status}
          </Badge>
        </div>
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

      {/* Project info */}
      <Card>
        <CardHeader>
          <CardTitle>Informações do Projeto</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem icon={Building2} label="Código interno" value={project.code ?? "—"} />
            <InfoItem icon={Building2} label="Tipo" value={formatProjectTypeLabel(project.projectType)} />
            <InfoItem icon={Building2} label="Área" value={project.areaM2 ? `${project.areaM2} m²` : "—"} />

            <InfoItem icon={CalendarDays} label="Data de início" value={formatDateBR(project.startDate)} />
            <InfoItem icon={CalendarDays} label="Término previsto" value={formatDateBR(project.expectedEndDate)} />
            <InfoItem icon={CalendarDays} label="Término real" value={formatDateBR(project.actualEndDate)} />

            <InfoItem icon={DollarSign} label="Orçamento estimado" value={formatCurrencyBRL(project.estimatedBudget)} />
            <InfoItem icon={DollarSign} label="Custo real" value={formatCurrencyBRL(project.actualCost)} />
            <InfoItem icon={DollarSign} label="Moeda" value={project.currency} />

            <div className="col-span-1 sm:col-span-2 lg:col-span-3">
              <InfoItem icon={MapPin} label="Endereço" value={formatAddressFull(project.address)} multiline />
            </div>
          </div>
        </CardContent>
      </Card>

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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ProjectDiaryPanel project={project} />
        <ProjectIssuesPanel project={project} />
        <ProjectFilesPanel project={project} />
      </div>
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
  multiline,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        {multiline ? (
          <p className="whitespace-pre-line font-medium text-sm">{value}</p>
        ) : (
          <p className="truncate font-medium text-sm">{value}</p>
        )}
      </div>
    </div>
  );
}

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function StageSelect({
  stages,
  id,
  label = "Etapa",
}: {
  stages: ProjectDetailDTO["stages"];
  id: string;
  label?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        name="stageId"
        className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <option value="">Sem etapa</option>
        {stages.map((stage) => (
          <option key={stage.id} value={stage.id}>
            {stage.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function ProjectDiaryPanel({ project }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createDiaryEntryAction, {} as DiaryEntryActionResult);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="size-4" />
          Diário
        </CardTitle>
        <CardDescription>Registros recentes da obra e fotos de acompanhamento.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="projectId" value={project.id} />
          <div className="space-y-2">
            <Label htmlFor="diary-title">Título</Label>
            <Input id="diary-title" name="title" required placeholder="Ex.: Concretagem do pavimento térreo" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="diary-content">Observações</Label>
            <Textarea id="diary-content" name="content" placeholder="Resumo do avanço, clima, equipe e ocorrências." />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StageSelect id="diary-stage" stages={project.stages} />
            <div className="space-y-2">
              <Label htmlFor="diary-visibility">Visibilidade</Label>
              <select
                id="diary-visibility"
                name="visibility"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                defaultValue="INTERNAL"
              >
                <option value="INTERNAL">Interno</option>
                <option value="CLIENT">Portal</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="diary-files">Fotos</Label>
            <Input id="diary-files" name="files" type="file" accept="image/*" multiple />
          </div>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.success && <p className="text-green-600 text-xs">Registro criado.</p>}
          <Button type="submit" disabled={pending} size="sm">
            <PlusIcon /> {pending ? "Criando..." : "Criar registro"}
          </Button>
        </form>

        <div className="space-y-3 border-t pt-4">
          {project.diaryEntries.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhum registro de diário neste projeto.</p>
          ) : (
            project.diaryEntries.map((entry) => (
              <div key={entry.id} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm">{entry.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {formatDateBR(entry.entryDate)} · {entry.authorName}
                    </p>
                  </div>
                  <Badge variant="outline">{VISIBILITY_LABELS[entry.visibility] ?? entry.visibility}</Badge>
                </div>
                {entry.content && <p className="mt-2 line-clamp-3 text-sm">{entry.content}</p>}
                <div className="mt-2 flex flex-wrap gap-2 text-muted-foreground text-xs">
                  {entry.stageName && <span>{entry.stageName}</span>}
                  {entry.fileCount > 0 && <span>{entry.fileCount} anexo(s)</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectIssuesPanel({ project }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createIssueAction, {} as IssueActionResult);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="size-4" />
          Pendências
        </CardTitle>
        <CardDescription>Itens operacionais que podem bloquear etapas.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="projectId" value={project.id} />
          <div className="space-y-2">
            <Label htmlFor="issue-title">Título</Label>
            <Input id="issue-title" name="title" required placeholder="Ex.: Aprovação estrutural pendente" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="issue-description">Descrição</Label>
            <Textarea id="issue-description" name="description" placeholder="Detalhe a pendência e o próximo passo." />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StageSelect id="issue-stage" stages={project.stages} />
            <div className="space-y-2">
              <Label htmlFor="issue-due-date">Prazo</Label>
              <Input id="issue-due-date" name="dueDate" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="issue-severity">Severidade</Label>
              <select
                id="issue-severity"
                name="severity"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                defaultValue="MEDIUM"
              >
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Média</option>
                <option value="HIGH">Alta</option>
                <option value="CRITICAL">Crítica</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="issue-visibility">Visibilidade</Label>
              <select
                id="issue-visibility"
                name="visibility"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                defaultValue="INTERNAL"
              >
                <option value="INTERNAL">Interno</option>
                <option value="CLIENT">Portal</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="blocking"
              value="true"
              className="size-4 rounded border border-input accent-primary"
            />
            Bloqueia a etapa vinculada
          </label>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.success && <p className="text-green-600 text-xs">Pendência criada.</p>}
          <Button type="submit" disabled={pending} size="sm">
            <PlusIcon /> {pending ? "Criando..." : "Criar pendência"}
          </Button>
        </form>

        <div className="space-y-3 border-t pt-4">
          {project.issues.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhuma pendência neste projeto.</p>
          ) : (
            project.issues.map((issue) => <IssueRow key={issue.id} issue={issue} />)
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function IssueRow({ issue }: { issue: ProjectDetailDTO["issues"][number] }) {
  const router = useRouter();

  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-sm">{issue.title}</p>
          <p className="text-muted-foreground text-xs">
            {issue.stageName ?? "Sem etapa"} · {issue.dueDate ? formatDateBR(issue.dueDate) : "Sem prazo"}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {issue.blocking && <Badge variant="destructive">Bloqueante</Badge>}
          <Badge variant={ISSUE_SEVERITY_VARIANTS[issue.severity] ?? "outline"}>
            {ISSUE_SEVERITY_LABELS[issue.severity] ?? issue.severity}
          </Badge>
          <Badge variant={ISSUE_STATUS_VARIANTS[issue.status] ?? "outline"}>
            {ISSUE_STATUS_LABELS[issue.status] ?? issue.status}
          </Badge>
        </div>
      </div>
      {issue.description && <p className="mt-2 line-clamp-2 text-sm">{issue.description}</p>}
      {["OPEN", "IN_PROGRESS"].includes(issue.status) && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={async () => {
              await updateIssueStatusAction(issue.id, "RESOLVED");
              router.refresh();
            }}
          >
            Resolver
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={async () => {
              await updateIssueStatusAction(issue.id, "CANCELLED");
              router.refresh();
            }}
          >
            Cancelar
          </Button>
        </div>
      )}
    </div>
  );
}

function ProjectFilesPanel({ project }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(uploadProjectFileAction, {} as FileActionResult);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="size-4" />
          Arquivos
        </CardTitle>
        <CardDescription>Documentos e anexos controlados por visibilidade.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="projectId" value={project.id} />
          <div className="space-y-2">
            <Label htmlFor="project-file">Arquivo</Label>
            <Input id="project-file" name="file" type="file" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="file-category">Categoria</Label>
              <select
                id="file-category"
                name="category"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                defaultValue="document"
              >
                <option value="document">Documento</option>
                <option value="drawing">Projeto técnico</option>
                <option value="photo">Foto</option>
                <option value="report">Relatório</option>
                <option value="other">Outro</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="file-visibility">Visibilidade</Label>
              <select
                id="file-visibility"
                name="visibility"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                defaultValue="INTERNAL"
              >
                <option value="INTERNAL">Interno</option>
                <option value="CLIENT">Portal</option>
              </select>
            </div>
          </div>
          {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
          {state?.error?.file && <p className="text-destructive text-xs">{state.error.file.join(", ")}</p>}
          {state?.success && <p className="text-green-600 text-xs">Arquivo enviado.</p>}
          <Button type="submit" disabled={pending} size="sm">
            <Upload /> {pending ? "Enviando..." : "Enviar arquivo"}
          </Button>
        </form>

        <div className="space-y-3 border-t pt-4">
          {project.files.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nenhum arquivo direto neste projeto.</p>
          ) : (
            project.files.map((file) => <ProjectFileRow key={file.id} file={file} projectId={project.id} />)
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectFileRow({ file, projectId }: { file: ProjectDetailDTO["files"][number]; projectId: string }) {
  const [, formAction, pending] = useActionState(deleteProjectFileAction, {} as FileActionResult);

  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
      <div className="min-w-0">
        <a
          href={file.blobUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 truncate font-medium text-sm underline-offset-4 hover:underline"
        >
          <span className="truncate">{file.originalName}</span>
          <ExternalLink className="size-3 shrink-0" />
        </a>
        <p className="text-muted-foreground text-xs">
          {formatBytes(file.size)} · {VISIBILITY_LABELS[file.visibility] ?? file.visibility}
        </p>
        <p className="text-muted-foreground text-xs">
          {formatDateBR(file.createdAt)}
          {file.uploaderName ? ` · ${file.uploaderName}` : ""}
        </p>
      </div>
      <form action={formAction}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="fileId" value={file.id} />
        <Button type="submit" variant="ghost" size="icon-sm" disabled={pending}>
          <Trash2Icon className="size-4 text-destructive" />
        </Button>
      </form>
    </div>
  );
}

function EditProjectDialog({ project }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [state, formAction, pending] = useActionState(updateProjectAction, {} as UpdateProjectResult);

  useEffect(() => {
    if (state?.data && !state.error) {
      setOpen(false);
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }, [state, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = buildProjectFormData(new FormData(event.currentTarget));
    formData.set("projectId", project.id);
    formAction(formData);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <PencilIcon /> Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle>Editar Projeto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <ScrollArea className="max-h-[calc(90vh-8rem)] px-4 py-4">
            <ProjectFormFields key={formKey} defaultValues={project} errors={state?.error} />
          </ScrollArea>
          <div className="flex items-center justify-end gap-2 border-t bg-muted/50 p-4">
            {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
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

function StageCard({ stage, projectId }: { stage: ProjectDetailDTO["stages"][number]; projectId: string }) {
  const [, formAction] = useActionState(
    async (_prev: UpdateStageStatusResult, formData: FormData) => updateStageStatusAction(stage.id, _prev, formData),
    {},
  );

  const [, addChecklistItemAction] = useActionState(
    async (_prev: ChecklistActionResult, formData: FormData) => createChecklistItemAction(projectId, _prev, formData),
    {},
  );

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-sm">{stage.name}</p>
          {stage.description && <p className="text-muted-foreground text-xs">{stage.description}</p>}
          <p className="mt-1 text-muted-foreground text-xs">{stage.progress}% concluído</p>
          {stage.blockReason && <p className="mt-1 text-destructive text-xs">{stage.blockReason}</p>}
        </div>
        <Badge variant={STAGE_STATUS_VARIANTS[stage.status] ?? "outline"}>
          {STAGE_STATUS_LABELS[stage.status] ?? stage.status}
        </Badge>
      </div>

      {/* Checklist items */}
      <div className="space-y-2 border-t pt-3">
        <p className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Checklist</p>

        {stage.checklistItems.length === 0 ? (
          <p className="text-muted-foreground text-xs italic">Nenhum item adicionado.</p>
        ) : (
          <div className="space-y-1.5">
            {stage.checklistItems.map((item) => (
              <div key={item.id} className="group flex items-center justify-between gap-2">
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
                      "font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                      item.checked && "text-muted-foreground line-through",
                    )}
                  >
                    {item.label}
                  </label>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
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
        <form action={addChecklistItemAction} className="mt-2 flex items-center gap-2">
          <input type="hidden" name="stageId" value={stage.id} />
          <Input name="label" placeholder="Novo item..." required className="h-8 text-xs" />
          <Button type="submit" size="xs" variant="secondary">
            <PlusIcon className="size-3" /> Adicionar
          </Button>
        </form>
      </div>

      <div className="border-t pt-2">
        <form action={formAction} className="grid gap-2 sm:grid-cols-[minmax(0,11rem)_7rem_minmax(0,1fr)_auto]">
          <Select name="status" defaultValue={stage.status}>
            <SelectTrigger id={`status-${stage.id}`} size="sm" className="h-8 w-full text-xs">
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
          <Input
            name="progress"
            type="number"
            min={0}
            max={100}
            defaultValue={stage.progress}
            aria-label="Progresso da etapa"
            className="h-8 text-xs"
          />
          <Input
            name="blockReason"
            defaultValue={stage.blockReason ?? ""}
            placeholder="Motivo do bloqueio"
            className="h-8 text-xs"
          />
          <Button type="submit" size="xs" variant="outline" className="h-8">
            Atualizar Status
          </Button>
        </form>
      </div>
    </div>
  );
}
