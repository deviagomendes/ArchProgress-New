import { getDiaryEntries } from "@/features/diary/repository/diary-repository";
import { prisma } from "@/lib/db";
import { requireInternal } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { CreateDiaryEntryDialog } from "./_components/create-diary-entry-dialog";
import { DiaryEntryList } from "./_components/diary-entry-list";

export default async function DiaryPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);

  const [dbEntries, projects] = await Promise.all([
    getDiaryEntries(ctx),
    prisma.project.findMany({
      where: { tenantId: ctx.tenantId },
      select: {
        id: true,
        name: true,
        stages: {
          select: {
            id: true,
            name: true,
          },
          orderBy: {
            order: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  // Map entries to the expected frontend format
  const formattedEntries = dbEntries.map((entry) => ({
    id: entry.id,
    title: entry.title,
    content: entry.content,
    entryDate: entry.entryDate,
    visibility: entry.visibility,
    tag: entry.tag,
    projectId: entry.projectId,
    project: {
      name: entry.project.name,
    },
    createdBy_: {
      name: entry.createdBy_.name,
      email: entry.createdBy_.email,
    },
    fileAssets: entry.fileAssets.map((f) => ({
      id: f.id,
      fileName: f.fileName,
      blobUrl: f.blobUrl,
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">Diário de Obra</h1>
          <p className="text-muted-foreground text-sm">Registre e consulte os diários de obra dos projetos.</p>
        </div>
        <CreateDiaryEntryDialog projects={projects} />
      </div>

      <DiaryEntryList entries={formattedEntries} />
    </div>
  );
}
