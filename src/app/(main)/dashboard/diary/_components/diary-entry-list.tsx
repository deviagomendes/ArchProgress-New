"use client";

import Image from "next/image";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, FileText, Globe, Lock, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { deleteDiaryEntryAction } from "@/features/diary/actions";

export interface DiaryEntry {
  id: string;
  title: string;
  content: string | null;
  entryDate: Date;
  visibility: "INTERNAL" | "CLIENT" | "PUBLIC";
  tag: string | null;
  projectId: string;
  project: {
    name: string;
  };
  createdBy_: {
    name: string | null;
    email: string;
  };
  fileAssets: {
    id: string;
    fileName: string;
    blobUrl: string;
  }[];
}

interface DiaryEntryListProps {
  entries: DiaryEntry[];
}

export function DiaryEntryList({ entries }: DiaryEntryListProps) {
  const handleDelete = async (id: string, projectId: string) => {
    if (!confirm("Tem certeza que deseja excluir este registro de diário?")) return;

    toast.promise(deleteDiaryEntryAction(id, projectId), {
      loading: "Excluindo registro...",
      success: () => {
        window.location.reload();
        return "Registro excluído com sucesso!";
      },
      error: "Erro ao excluir registro.",
    });
  };

  if (entries.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <FileText className="size-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Nenhum registro de diário</EmptyTitle>
          <EmptyDescription>
            O diário de obra ainda não foi iniciado. Comece adicionando o primeiro registro do dia.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4">
      {entries.map((entry) => (
        <Card key={entry.id} className="overflow-hidden">
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <CardTitle className="text-base leading-none">{entry.title}</CardTitle>
                <CardDescription className="mt-1">
                  Projeto: {entry.project.name} • Autor: {entry.createdBy_.name ?? entry.createdBy_.email}
                </CardDescription>
              </div>
              <CardAction>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={entry.visibility === "INTERNAL" ? "outline" : "secondary"}>
                    {entry.visibility === "INTERNAL" ? (
                      <>
                        <Lock className="mr-1 size-3" />
                        Interno
                      </>
                    ) : (
                      <>
                        <Globe className="mr-1 size-3 text-emerald-600" />
                        Cliente
                      </>
                    )}
                  </Badge>
                  <Badge variant="outline">
                    <CalendarDays className="mr-1 size-3" />
                    {format(new Date(entry.entryDate), "dd/MM/yyyy", { locale: ptBR })}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {format(new Date(entry.entryDate), "HH:mm", { locale: ptBR })}
                  </span>
                  <Button variant="ghost" size="icon-sm" onClick={() => handleDelete(entry.id, entry.projectId)}>
                    <Trash2Icon className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </CardAction>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {entry.content && <p className="whitespace-pre-wrap text-sm leading-relaxed">{entry.content}</p>}

            {entry.fileAssets.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3 md:grid-cols-4">
                {entry.fileAssets.map((file) => (
                  <a
                    key={file.id}
                    href={file.blobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative aspect-video overflow-hidden rounded-lg border bg-muted"
                  >
                    <Image
                      src={file.blobUrl}
                      alt={file.fileName}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            )}

            {entry.tag && (
              <>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {entry.tag}
                  </Badge>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
