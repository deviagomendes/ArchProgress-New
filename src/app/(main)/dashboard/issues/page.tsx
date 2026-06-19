import { getIssuesForTenant } from "@/features/issues/repository/issue-repository";
import { getProjects } from "@/features/projects/queries/get-projects";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { buildBoard } from "./_components/issues-board/data";
import { IssuesBoard } from "./_components/issues-board/issues-board";

export default async function IssuesPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);

  const [dbIssues, projects] = await Promise.all([getIssuesForTenant(ctx), getProjects(ctx)]);

  const initialBoardState = buildBoard(dbIssues);
  const projectOptions = projects.map((p) => ({
    id: p.id,
    name: p.name,
  }));

  return (
    <div data-content-padding="false">
      <IssuesBoard initialBoardState={initialBoardState} projects={projectOptions} />
    </div>
  );
}
