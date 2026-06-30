"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Building2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import type { RecentProjectRow } from "./schema";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Rascunho",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  PAUSED: "Pausado",
  CANCELLED: "Cancelado",
};

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  DRAFT: "outline",
  IN_PROGRESS: "default",
  COMPLETED: "secondary",
  PAUSED: "outline",
  CANCELLED: "destructive",
};

export const recentProjectsColumns: ColumnDef<RecentProjectRow>[] = [
  {
    id: "search",
    accessorFn: (row) => `${row.name} ${row.description ?? ""}`,
    filterFn: "includesString",
    enableHiding: true,
  },
  {
    accessorKey: "name",
    header: "Projeto",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-md border bg-muted">
          <Building2 className="size-4 text-muted-foreground" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-sm leading-none">{row.original.name}</div>
          {row.original.description ? (
            <div className="truncate text-muted-foreground text-xs">{row.original.description}</div>
          ) : null}
        </div>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "status",
    header: "Status",
    filterFn: "equalsString",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANTS[row.original.status] ?? "outline"}>
        {STATUS_LABELS[row.original.status] ?? row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "progress",
    header: "Progresso",
    cell: ({ row }) => (
      <div className="flex w-32 items-center gap-2">
        <Progress value={row.original.progress} className="flex-1" />
        <span className="text-xs tabular-nums">{row.original.progress}%</span>
      </div>
    ),
  },
  {
    accessorKey: "stageCount",
    header: "Etapas",
    cell: ({ row }) => <span className="text-sm">{row.original.stageCount}</span>,
  },
  {
    accessorKey: "clientCount",
    header: "Clientes",
    cell: ({ row }) => <span className="text-sm">{row.original.clientCount}</span>,
  },
  {
    accessorKey: "createdAt",
    header: "Criado em",
    cell: ({ row }) => <span className="text-sm">{format(parseISO(row.original.createdAt), "dd/MM/yyyy")}</span>,
  },
];
