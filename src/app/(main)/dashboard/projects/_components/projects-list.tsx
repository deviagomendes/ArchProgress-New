import Link from "next/link";

import { FolderIcon, MapPinIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import type { ProjectListItemDTO } from "@/features/projects/types";

import { formatAddressCityState, formatCurrencyBRL, formatDateBR, formatProjectTypeLabel } from "./project-utils";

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

interface Props {
  projects: ProjectListItemDTO[];
}

export function ProjectsList({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <FolderIcon className="size-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Nenhum projeto cadastrado</EmptyTitle>
          <EmptyDescription>Crie seu primeiro projeto para começar a acompanhar as obras e etapas.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
          <Card className="h-full cursor-pointer transition-colors hover:bg-muted/50">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="truncate">{project.name}</CardTitle>
                <Badge variant={STATUS_VARIANTS[project.status] ?? "outline"}>
                  {STATUS_LABELS[project.status] ?? project.status}
                </Badge>
              </div>
              {project.description && <CardDescription className="line-clamp-2">{project.description}</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                {project.code && (
                  <div>
                    <span className="text-muted-foreground text-xs">Código</span>
                    <p className="font-medium">{project.code}</p>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground text-xs">Tipo</span>
                  <p className="font-medium">{formatProjectTypeLabel(project.projectType)}</p>
                </div>
                <div className="col-span-2 flex items-start gap-1.5 text-muted-foreground text-xs">
                  <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                  <span>{formatAddressCityState(project.address)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground text-xs">
                {project.expectedEndDate && <span>Término: {formatDateBR(project.expectedEndDate)}</span>}
                <span>{formatCurrencyBRL(project.estimatedBudget, { compact: true })}</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-muted-foreground text-xs">
                  <span>Progresso</span>
                  <span>{project.progress}%</span>
                </div>
                <Progress value={project.progress} />
              </div>
              <div className="flex items-center gap-4 text-muted-foreground text-xs">
                <span>
                  {project.stageCount} etapa{project.stageCount !== 1 ? "s" : ""}
                </span>
                <span>
                  {project.clientCount} cliente{project.clientCount !== 1 ? "s" : ""}
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
