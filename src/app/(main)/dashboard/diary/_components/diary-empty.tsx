import { FileText } from "lucide-react";

import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export function DiaryEmpty() {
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
