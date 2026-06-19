import { Building2, ClipboardList, TrendingUp } from "lucide-react";

import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

export function PortalStats({
  totalProjects,
  averageProgress,
  totalStages,
}: {
  totalProjects: number;
  averageProgress: number;
  totalStages: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Projetos</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Building2 className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{totalProjects}</div>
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
          <CardDescription>Etapas</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <ClipboardList className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{totalStages}</div>
        </CardContent>
      </Card>
    </div>
  );
}
