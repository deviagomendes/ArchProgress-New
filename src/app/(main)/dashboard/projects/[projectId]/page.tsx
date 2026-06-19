import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getProjectById } from "@/features/projects/queries/get-projects";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { ProjectDetail } from "./_components/project-detail";

interface Props {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { projectId } = await params;
  const ctx = await resolveInternalContext();
  requireInternal(ctx);

  const project = await getProjectById(ctx, projectId);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/projects">
          <Button variant="ghost" size="icon">
            <ArrowLeftIcon className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground text-sm">Detalhes do projeto</p>
        </div>
      </div>
      <ProjectDetail project={project} />
    </div>
  );
}
