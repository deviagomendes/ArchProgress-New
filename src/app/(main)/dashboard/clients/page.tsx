import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getClients } from "@/features/clients/queries/get-clients";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { ClientsTable } from "./_components/clients-table/table";
import { CreateClientForm } from "./_components/create-client-form";

export default async function ClientsPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);
  requireRole(ctx, "ADMIN");
  const clients = await getClients(ctx);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">Clientes</h1>
          <p className="text-muted-foreground text-sm">Gerencie os perfis de clientes vinculados ao escritório.</p>
        </div>
        <CreateClientForm />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl leading-none">Lista de clientes</CardTitle>
          <CardDescription>Busque, filtre e organize os clientes do escritório.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-0">
          <ClientsTable clients={clients} />
        </CardContent>
      </Card>
    </div>
  );
}
