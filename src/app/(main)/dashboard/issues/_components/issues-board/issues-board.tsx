"use client";

import * as React from "react";
import { useActionState } from "react";

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Kanban as KanbanIcon, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createIssueAction, updateIssueStatusAction } from "@/features/issues/actions";

import { columnIds, columns, findColumnId, findIssue } from "./data";
import { IssueCard, SortableIssueCard } from "./issue-card";
import type { BoardState, Issue, IssueStatus } from "./types";

interface Props {
  initialBoardState: BoardState;
  projects: { id: string; name: string }[];
}

export function IssuesBoard({ initialBoardState, projects }: Props) {
  const [board, setBoard] = React.useState<BoardState>(initialBoardState);
  const [activeIssue, setActiveIssue] = React.useState<Issue | null>(null);
  const [, setActiveColumnId] = React.useState<IssueStatus | null>(null);
  const boardBeforeDrag = React.useRef<BoardState | null>(null);
  const [query, setQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);

  React.useEffect(() => {
    setBoard(initialBoardState);
  }, [initialBoardState]);

  const [state, formAction, pending] = useActionState(async (prev: any, formData: FormData) => {
    const res = await createIssueAction(prev, formData);
    if (res.success) {
      setDialogOpen(false);
      toast.success("Pendência criada com sucesso!");
      // Refresh page or let Server Component handle reload
      window.location.reload();
    } else if (res.error?._form) {
      toast.error(res.error._form.join(", "));
    }
    return res;
  }, {});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const visibleBoard = React.useMemo<BoardState>(() => {
    const lower = query.toLowerCase();
    if (!lower) return board;
    const result: BoardState = { OPEN: [], IN_PROGRESS: [], RESOLVED: [], CLOSED: [] };
    for (const columnId of columnIds) {
      result[columnId] = (board[columnId] ?? []).filter(
        (issue) =>
          issue.title.toLowerCase().includes(lower) ||
          issue.description.toLowerCase().includes(lower) ||
          issue.project.toLowerCase().includes(lower),
      );
    }
    return result;
  }, [board, query]);

  function handleDragStart(event: DragStartEvent) {
    const issue = findIssue(board, String(event.active.id));
    boardBeforeDrag.current = board;
    setActiveIssue(issue ?? null);
    setActiveColumnId(findColumnId(board, String(event.active.id)) ?? null);
  }

  function handleDragCancel() {
    if (boardBeforeDrag.current) {
      setBoard(boardBeforeDrag.current);
    }
    boardBeforeDrag.current = null;
    setActiveIssue(null);
    setActiveColumnId(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setBoard((currentBoard) => {
      const activeColId = findColumnId(currentBoard, activeId);
      const overColId = findColumnId(currentBoard, overId);

      if (overColId) setActiveColumnId(overColId);

      if (!activeColId || !overColId || activeColId === overColId) return currentBoard;

      const activeItems = currentBoard[activeColId] ?? [];
      const overItems = currentBoard[overColId] ?? [];
      const activeIndex = activeItems.findIndex((issue) => issue.id === activeId);
      if (activeIndex === -1) return currentBoard;

      const overIndex = overItems.findIndex((issue) => issue.id === overId);
      const nextIndex = overIndex >= 0 ? overIndex : overItems.length;
      const activeItem = { ...activeItems[activeIndex], status: overColId };

      return {
        ...currentBoard,
        [activeColId]: activeItems.filter((issue) => issue.id !== activeId),
        [overColId]: [...overItems.slice(0, nextIndex), activeItem, ...overItems.slice(nextIndex)],
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    boardBeforeDrag.current = null;
    setActiveIssue(null);
    setActiveColumnId(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    let finalColId: IssueStatus | null = null;

    setBoard((currentBoard) => {
      const activeColumnId = findColumnId(currentBoard, activeId);
      const overColumnId = findColumnId(currentBoard, overId);
      if (!activeColumnId || !overColumnId) return currentBoard;

      finalColId = overColumnId;

      const activeItems = currentBoard[activeColumnId] ?? [];
      const overItems = currentBoard[overColumnId] ?? [];
      const activeIndex = activeItems.findIndex((issue) => issue.id === activeId);
      const overIndex = overItems.findIndex((issue) => issue.id === overId);

      if (activeColumnId === overColumnId) {
        if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) return currentBoard;
        const reordered = [...activeItems];
        const [moved] = reordered.splice(activeIndex, 1);
        reordered.splice(overIndex, 0, moved);
        return { ...currentBoard, [activeColumnId]: reordered };
      }

      return {
        ...currentBoard,
        [overColumnId]: overItems.map((issue) => (issue.id === activeId ? { ...issue, status: overColumnId } : issue)),
      };
    });

    if (finalColId) {
      toast.promise(updateIssueStatusAction(activeId, finalColId), {
        loading: "Atualizando status...",
        success: "Status atualizado!",
        error: "Falha ao salvar alteração.",
      });
    }
  }

  return (
    <div className="flex h-[calc(100dvh-var(--dashboard-header-height))] min-h-0 min-w-0 flex-col overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="flex items-center gap-2">
          <KanbanIcon className="size-5" />
          <h2 className="font-medium text-base">Quadro de Pendências</h2>
        </div>

        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <InputGroup className="min-w-0 sm:w-64">
            <InputGroupInput
              type="search"
              placeholder="Buscar pendências"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <InputGroupAddon>
              <Search className="size-4" />
            </InputGroupAddon>
          </InputGroup>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="size-4" />
                Nova Pendência
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nova Pendência</DialogTitle>
              </DialogHeader>
              <form action={formAction} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="projectId">Projeto</Label>
                  <Select name="projectId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um projeto" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {projects.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input id="title" name="title" required placeholder="Ex: Ajustar elétrica da sala" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Input id="description" name="description" placeholder="Ex: Detalhes do ajuste..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="severity">Gravidade</Label>
                    <Select name="severity" defaultValue="MEDIUM">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Baixa</SelectItem>
                        <SelectItem value="MEDIUM">Média</SelectItem>
                        <SelectItem value="HIGH">Alta</SelectItem>
                        <SelectItem value="CRITICAL">Crítica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Prazo</Label>
                    <Input id="dueDate" name="dueDate" type="date" />
                  </div>
                </div>

                {state?.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}

                <Button type="submit" disabled={pending} className="w-full">
                  {pending ? "Salvando..." : "Salvar Pendência"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <DndContext
        id="issues-board"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="scrollbar-thin min-h-0 min-w-0 flex-1 overflow-x-auto overflow-y-hidden bg-muted/25 px-4 pt-4 pb-0 [scrollbar-color:var(--border)_transparent] lg:px-5 lg:pt-5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-1">
          <div className="inline-grid h-full min-w-full grid-cols-[repeat(4,minmax(18rem,1fr))] gap-4">
            {columns.map((column) => (
              <section key={column.id} className="flex min-h-0 flex-col rounded-t-xl border bg-muted/50">
                <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
                  <div className="min-w-0 space-y-1">
                    <h2 className="truncate font-medium text-base leading-none">{column.title}</h2>
                    <p className="text-muted-foreground text-sm tabular-nums leading-none">
                      {(visibleBoard[column.id] ?? []).length} pendência
                      {(visibleBoard[column.id] ?? []).length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <SortableContext
                  items={(visibleBoard[column.id] ?? []).map((issue) => issue.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-3 [scrollbar-color:var(--border)_transparent] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1">
                    {(visibleBoard[column.id] ?? []).map((issue) => (
                      <SortableIssueCard key={issue.id} issue={issue} />
                    ))}
                  </div>
                </SortableContext>
              </section>
            ))}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>
          {activeIssue ? <IssueCard issue={activeIssue} isOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
