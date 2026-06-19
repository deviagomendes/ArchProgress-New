"use client";

import { useSortable } from "@dnd-kit/sortable";
import { ArrowUpRight, CalendarDays, Flame, Minus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { Issue, IssueSeverity } from "./types";

const severityConfig: Record<
  IssueSeverity,
  { icon: typeof Flame; variant: "destructive" | "secondary"; className: string; label: string }
> = {
  CRITICAL: {
    icon: Flame,
    variant: "destructive",
    className: "border-transparent bg-red-600 text-white",
    label: "Crítica",
  },
  HIGH: {
    icon: Flame,
    variant: "destructive",
    className: "border-transparent",
    label: "Alta",
  },
  MEDIUM: {
    icon: ArrowUpRight,
    variant: "secondary",
    className: "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    label: "Média",
  },
  LOW: {
    icon: Minus,
    variant: "secondary",
    className: "bg-slate-500/10 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
    label: "Baixa",
  },
};

export function IssueCard({ issue, isOverlay }: { issue: Issue; isOverlay?: boolean }) {
  const severity = severityConfig[issue.severity] ?? severityConfig.MEDIUM;
  const SeverityIcon = severity.icon;

  return (
    <Card
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground shadow-xs",
        isOverlay && "w-68 rotate-1 shadow-lg",
      )}
    >
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 truncate font-medium text-sm leading-none">{issue.title}</h3>
          <Badge
            variant={severity.variant}
            className={cn("shrink-0 rounded-md border-transparent px-2 font-medium", severity.className)}
          >
            <SeverityIcon className="size-3" />
            {severity.label}
          </Badge>
        </div>
        {issue.description && (
          <p className="line-clamp-2 text-muted-foreground text-sm leading-5">{issue.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between text-muted-foreground text-sm">
        <Badge variant="outline" className="text-xs">
          {issue.project}
        </Badge>
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs">{issue.dueDate}</span>
          <CalendarDays className="size-3" />
        </div>
      </div>
    </Card>
  );
}

export function SortableIssueCard({ issue }: { issue: Issue }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    data: { type: "issue", issue },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn("touch-none", isDragging && "opacity-30")}
      {...attributes}
      {...listeners}
    >
      <IssueCard issue={issue} />
    </div>
  );
}
