import { Building2, TrendingUp, Users } from "lucide-react";

import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import type { ProjectListItemDTO } from "@/features/projects/types";

export function ProjectMetrics({ projects }: { projects: ProjectListItemDTO[] }) {
  const total = projects.length;
  const active = projects.filter((p) => p.status === "IN_PROGRESS").length;
  const averageProgress = total > 0 ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / total) : 0;
  const totalClients = projects.reduce((s, p) => s + p.clientCount, 0);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Projetos ativos</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Building2 className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">
            {active} <span className="text-muted-foreground text-sm">/ {total}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Progresso médio</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <TrendingUp className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{averageProgress}%</div>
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
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{totalClients}</div>
        </CardContent>
      </Card>
    </div>
  );
}
