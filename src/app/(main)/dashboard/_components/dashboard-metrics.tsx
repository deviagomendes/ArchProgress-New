import { Building2, ClipboardList, TrendingUp, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

export interface DashboardMetricsProps {
  metrics: {
    totalProjects: number;
    activeProjects: number;
    averageProgress: number;
    totalClients: number;
    totalStages: number;
    completedStages: number;
  };
}

export function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  const activeDelta =
    metrics.totalProjects > 0 ? Math.round((metrics.activeProjects / metrics.totalProjects) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs md:grid-cols-2 xl:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card>
        <CardHeader>
          <CardDescription>Projetos</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Building2 className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">{metrics.totalProjects}</div>
            <Badge variant="outline">{activeDelta}% ativos</Badge>
          </div>
          <p className="text-muted-foreground text-sm">{metrics.activeProjects} projetos em andamento</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Progresso Médio</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <TrendingUp className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">
              {metrics.averageProgress}%
            </div>
            <Badge>
              <TrendingUp className="size-3" />
              médio
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">Progresso médio entre todos os projetos</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Etapas</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <ClipboardList className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">{metrics.totalStages}</div>
            <Badge variant="secondary">{metrics.completedStages} concluídas</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Etapas cadastradas em todos os projetos</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Clientes</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Users className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">{metrics.totalClients}</div>
            <Badge variant="outline">vinculados</Badge>
          </div>
          <p className="text-muted-foreground text-sm">Perfis de clientes no escritório</p>
        </CardContent>
      </Card>
    </div>
  );
}
