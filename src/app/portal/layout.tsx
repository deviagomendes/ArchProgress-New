import type { ReactNode } from "react";

import { requireClient } from "@/lib/permissions";
import { resolvePortalContext } from "@/lib/tenant/resolve-context";

export default async function PortalLayout({ children }: { children: ReactNode }) {
  // Verify client access on every portal route
  const ctx = await resolvePortalContext();
  requireClient(ctx);

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 p-4 md:p-8">
      <header>
        <h1 className="font-semibold text-2xl tracking-tight">Portal do Cliente</h1>
        <p className="text-muted-foreground text-sm">Acompanhe o andamento dos seus projetos.</p>
      </header>
      {children}
    </div>
  );
}
