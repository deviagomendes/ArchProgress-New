import { getStageOverview } from "@/features/stages/queries/get-stages";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { StagesMetrics } from "./_components/stages-metrics";
import { StagesOverview } from "./_components/stages-overview";

export default async function StagesPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);
  const stages = await getStageOverview(ctx);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Etapas</h1>
        <p className="text-muted-foreground text-sm">Acompanhe as etapas e fases de todos os projetos.</p>
      </div>
      <StagesMetrics stages={stages} />
      <StagesOverview stages={stages} />
    </div>
  );
}
