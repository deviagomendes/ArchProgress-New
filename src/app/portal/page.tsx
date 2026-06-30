import Link from "next/link";

import { FolderOpenIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { getPortalProjects } from "@/features/portal/queries/get-portal-projects";
import { resolvePortalContext } from "@/lib/tenant/resolve-context";

import { PortalStats } from "./_components/portal-stats";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Rascunho",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  PAUSED: "Pausado",
  CANCELLED: "Cancelado",
};

export default async function PortalPage() {
  const ctx = await resolvePortalContext();
  const projects = await getPortalProjects(ctx);

  const totalProjects = projects.length;
  const averageProgress =
    totalProjects > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / totalProjects) : 0;
  const totalStages = projects.reduce((sum, p) => sum + p.stageCount, 0);

  if (projects.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <FolderOpenIcon className="size-12 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Nenhum projeto vinculado</EmptyTitle>
          <EmptyDescription>
            Seu escritório ainda não vinculou você a nenhum projeto. Quando um projeto for compartilhado, ele aparecerá
            aqui.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-6">
      <PortalStats totalProjects={totalProjects} averageProgress={averageProgress} totalStages={totalStages} />

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <Link key={project.id} href={`/portal/projects/${project.id}`}>
            <Card className="h-full cursor-pointer transition-colors hover:bg-muted/50">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="truncate">{project.name}</CardTitle>
                  <Badge variant="outline">{STATUS_LABELS[project.status] ?? project.status}</Badge>
                </div>
                {project.description && (
                  <CardDescription className="line-clamp-2">{project.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-muted-foreground text-xs">
                    <span>Progresso</span>
                    <span>{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} />
                </div>
              </CardContent>
              <CardFooter className="text-muted-foreground text-xs">
                {project.stageCount} etapa{project.stageCount !== 1 ? "s" : ""}
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
