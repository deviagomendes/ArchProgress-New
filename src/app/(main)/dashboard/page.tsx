import { getClients } from "@/features/clients/queries/get-clients";
import { getProjects } from "@/features/projects/queries/get-projects";
import { getStageOverview } from "@/features/stages/queries/get-stages";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { DashboardMetrics } from "./_components/dashboard-metrics";
import { QuickActions } from "./_components/quick-actions";
import { RecentProjectsTable } from "./_components/recent-projects-table/table";

export default async function DashboardPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);

  const [projects, clients, stages] = await Promise.all([
    getProjects(ctx),
    ctx.role === "ADMIN" ? getClients(ctx) : Promise.resolve([]),
    getStageOverview(ctx),
  ]);

  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === "IN_PROGRESS").length;
  const averageProgress =
    totalProjects > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / totalProjects) : 0;

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Visão Geral</h1>
        <p className="text-muted-foreground text-sm">Acompanhe projetos, etapas e clientes do escritório.</p>
      </div>

      <DashboardMetrics
        metrics={{
          totalProjects,
          activeProjects,
          averageProgress,
          totalClients: clients.length,
          totalStages: stages.length,
          completedStages: stages.filter((s) => s.status === "COMPLETED").length,
        }}
      />

      <QuickActions />

      <RecentProjectsTable projects={projects} />
    </div>
  );
}
