import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowLeftIcon, Building2, ClipboardList, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPortalProjectDetail } from "@/features/portal/queries/get-portal-projects";
import { resolvePortalContext } from "@/lib/tenant/resolve-context";
import { cn } from "@/lib/utils";

const STAGE_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Não iniciada",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  BLOCKED: "Bloqueada",
};

interface Props {
  params: Promise<{ projectId: string }>;
}

export default async function PortalProjectDetailPage({ params }: Props) {
  const { projectId } = await params;
  const ctx = await resolvePortalContext();
  const project = await getPortalProjectDetail(ctx, projectId);

  if (!project) {
    notFound();
  }

  const completedStages = project.stages.filter((s) => s.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/portal">
          <Button variant="ghost" size="icon">
            <ArrowLeftIcon className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">{project.name}</h1>
          {project.description && <p className="text-muted-foreground text-sm">{project.description}</p>}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progresso</CardDescription>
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
            <CardDescription>Restantes</CardDescription>
            <CardAction>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <TrendingUp className="size-4" />
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">
              {project.stages.length - completedStages}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="stages" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
          <TabsTrigger value="stages">Etapas</TabsTrigger>
          <TabsTrigger value="diary">Diário de Obra</TabsTrigger>
          <TabsTrigger value="issues">Pendências</TabsTrigger>
          <TabsTrigger value="files">Arquivos</TabsTrigger>
        </TabsList>

        {/* Stages Tab */}
        <TabsContent value="stages" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Etapas</CardTitle>
              <CardDescription>Acompanhamento detalhado das etapas do projeto.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.stages.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma etapa cadastrada ainda.</p>
              ) : (
                <div className="space-y-4">
                  {project.stages.map((stage) => (
                    <div key={stage.id} className="space-y-3 rounded-lg border p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-sm">{stage.name}</p>
                          {stage.description && <p className="text-muted-foreground text-xs">{stage.description}</p>}
                          <p className="mt-1 text-muted-foreground text-xs">{stage.progress}% concluído</p>
                        </div>
                        <Badge variant={stage.status === "COMPLETED" ? "secondary" : "outline"}>
                          {STAGE_STATUS_LABELS[stage.status] ?? stage.status}
                        </Badge>
                      </div>

                      {stage.checklistItems.length > 0 && (
                        <div className="space-y-1.5 border-t pt-2.5">
                          <p className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                            Itens concluídos
                          </p>
                          {stage.checklistItems.map((item) => (
                            <div key={item.id} className="flex items-center gap-2">
                              <Checkbox id={`portal-item-${item.id}`} checked={item.checked} disabled />
                              <label
                                htmlFor={`portal-item-${item.id}`}
                                className={cn(
                                  "font-medium text-foreground/80 text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-75",
                                  item.checked && "text-muted-foreground line-through",
                                )}
                              >
                                {item.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Diary Tab */}
        <TabsContent value="diary" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Diário de Obra</CardTitle>
              <CardDescription>Registros diários e fotos do andamento da sua obra.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.diaryEntries.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma atualização registrada no diário ainda.</p>
              ) : (
                <div className="space-y-4">
                  {project.diaryEntries.map((entry) => (
                    <div key={entry.id} className="space-y-3 rounded-lg border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-sm">{entry.title}</h4>
                          <span className="text-muted-foreground text-xs">
                            {format(new Date(entry.entryDate), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                        {entry.tag && (
                          <Badge variant="secondary" className="text-xs uppercase">
                            {entry.tag}
                          </Badge>
                        )}
                      </div>
                      {entry.content && (
                        <p className="whitespace-pre-wrap text-foreground/80 text-xs leading-relaxed">
                          {entry.content}
                        </p>
                      )}

                      {entry.fileAssets.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3">
                          {entry.fileAssets.map((img) => (
                            <a
                              key={img.id}
                              href={img.blobUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group relative aspect-video overflow-hidden rounded-md border bg-muted"
                            >
                              <Image
                                src={img.blobUrl}
                                alt={img.fileName}
                                fill
                                unoptimized
                                sizes="(max-width: 640px) 50vw, 33vw"
                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                              />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issues Tab */}
        <TabsContent value="issues" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pendências</CardTitle>
              <CardDescription>Pendências públicas que demandam atenção.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.issues.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma pendência ativa.</p>
              ) : (
                <div className="space-y-2">
                  {project.issues.map((issue) => (
                    <div key={issue.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="font-medium text-sm">{issue.title}</p>
                        {issue.description && <p className="text-muted-foreground text-xs">{issue.description}</p>}
                        {issue.dueDate && (
                          <p className="mt-0.5 text-muted-foreground text-xxs">
                            Prazo: {format(new Date(issue.dueDate), "dd/MM/yyyy")}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            issue.severity === "CRITICAL" || issue.severity === "HIGH" ? "destructive" : "secondary"
                          }
                        >
                          {issue.severity === "CRITICAL"
                            ? "Crítica"
                            : issue.severity === "HIGH"
                              ? "Alta"
                              : issue.severity === "MEDIUM"
                                ? "Média"
                                : "Baixa"}
                        </Badge>
                        <Badge variant="outline">
                          {issue.status === "OPEN"
                            ? "Aberta"
                            : issue.status === "IN_PROGRESS"
                              ? "Em andamento"
                              : issue.status === "RESOLVED"
                                ? "Resolvida"
                                : "Cancelada"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Files Tab */}
        <TabsContent value="files" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Documentos</CardTitle>
              <CardDescription>Plantas, renders e arquivos compartilhados com você.</CardDescription>
            </CardHeader>
            <CardContent>
              {project.fileAssets.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhum arquivo compartilhado ainda.</p>
              ) : (
                <div className="divide-y">
                  {project.fileAssets.map((file) => (
                    <div key={file.id} className="flex items-center justify-between py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-sm">{file.originalName}</p>
                        <p className="text-muted-foreground text-xs">
                          {format(new Date(file.createdAt), "dd/MM/yyyy")} •{" "}
                          {Math.round((file.size / 1024 / 1024) * 100) / 100} MB
                        </p>
                      </div>
                      <a href={file.blobUrl} download target="_blank" rel="noreferrer">
                        <Button size="sm" variant="outline">
                          Visualizar
                        </Button>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
