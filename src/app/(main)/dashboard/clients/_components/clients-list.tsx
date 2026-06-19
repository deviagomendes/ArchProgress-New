import { UsersIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ClientListItemDTO } from "@/features/clients/types";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
  INVITED: "Convidado",
};

interface Props {
  clients: ClientListItemDTO[];
}

export function ClientsList({ clients }: Props) {
  if (clients.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia>
            <UsersIcon className="size-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Nenhum cliente cadastrado</EmptyTitle>
          <EmptyDescription>Cadastre o primeiro cliente para vincular a projetos e obras.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>E-mail</TableHead>
          <TableHead>Empresa</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Projetos</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {clients.map((client) => (
          <TableRow key={client.id}>
            <TableCell className="font-medium">{client.name}</TableCell>
            <TableCell>{client.email}</TableCell>
            <TableCell>{client.company ?? "-"}</TableCell>
            <TableCell>
              <Badge variant={client.status === "ACTIVE" ? "default" : "secondary"}>
                {STATUS_LABELS[client.status] ?? client.status}
              </Badge>
            </TableCell>
            <TableCell>{client.projectCount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
