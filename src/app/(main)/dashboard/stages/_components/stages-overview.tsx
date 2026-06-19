import Link from "next/link";

import { ListOrderedIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StageOverviewItemDTO } from "@/features/stages/types";

const STAGE_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Não iniciada",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  BLOCKED: "Bloqueada",
};

const STAGE_STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  NOT_STARTED: "outline",
  IN_PROGRESS: "default",
  COMPLETED: "secondary",
  BLOCKED: "destructive",
};

interface Props {
  stages: StageOverviewItemDTO[];
}

export function StagesOverview({ stages }: Props) {
  if (stages.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <ListOrderedIcon className="size-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Nenhuma etapa cadastrada</EmptyTitle>
          <EmptyDescription>As etapas aparecerão aqui após serem criadas nos projetos.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Etapa</TableHead>
          <TableHead>Projeto</TableHead>
          <TableHead>Ordem</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stages.map((stage) => (
          <TableRow key={stage.id}>
            <TableCell className="font-medium">{stage.name}</TableCell>
            <TableCell>
              <Link
                href={`/dashboard/projects/${stage.projectId}`}
                className="text-primary underline-offset-4 hover:underline"
              >
                {stage.projectName}
              </Link>
            </TableCell>
            <TableCell>{stage.order}</TableCell>
            <TableCell>
              <Badge variant={STAGE_STATUS_VARIANTS[stage.status] ?? "outline"}>
                {STAGE_STATUS_LABELS[stage.status] ?? stage.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
