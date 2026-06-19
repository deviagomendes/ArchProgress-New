import { getProjects } from "@/features/projects/queries/get-projects";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { CreateProjectForm } from "./_components/create-project-form";
import { ProjectMetrics } from "./_components/project-metrics";
import { ProjectsList } from "./_components/projects-list";

export default async function ProjectsPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);
  const projects = await getProjects(ctx);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">Projetos</h1>
          <p className="text-muted-foreground text-sm">Gerencie os projetos e obras do seu escritório.</p>
        </div>
        <CreateProjectForm />
      </div>
      <ProjectMetrics projects={projects} />
      <ProjectsList projects={projects} />
    </div>
  );
}
