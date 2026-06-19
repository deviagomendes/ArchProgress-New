import { CheckCircle2, ClipboardList, Loader2, XCircle } from "lucide-react";

import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import type { StageOverviewItemDTO } from "@/features/stages/types";

export function StagesMetrics({ stages }: { stages: StageOverviewItemDTO[] }) {
  const total = stages.length;
  const completed = stages.filter((s) => s.status === "COMPLETED").length;
  const inProgress = stages.filter((s) => s.status === "IN_PROGRESS").length;
  const blocked = stages.filter((s) => s.status === "BLOCKED").length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Total de etapas</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <ClipboardList className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{total}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Em andamento</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Loader2 className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{inProgress}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Concluídas</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <CheckCircle2 className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{completed}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Bloqueadas</CardDescription>
          <CardAction>
            <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <XCircle className="size-4" />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="font-medium text-2xl tabular-nums leading-none tracking-tight">{blocked}</div>
        </CardContent>
      </Card>
    </div>
  );
}
