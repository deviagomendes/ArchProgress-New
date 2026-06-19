import Link from "next/link";

import { Building2, ClipboardList, FileText, MessageSquare, Users } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
  {
    title: "Novo projeto",
    description: "Cadastrar uma obra ou empreitada",
    href: "/dashboard/projects",
    icon: Building2,
  },
  {
    title: "Nova etapa",
    description: "Adicionar uma fase a um projeto",
    href: "/dashboard/stages",
    icon: ClipboardList,
  },
  {
    title: "Diário de obra",
    description: "Registrar o acompanhamento do dia",
    href: "/dashboard/diary",
    icon: FileText,
  },
  {
    title: "Pendência",
    description: "Registrar um problema ou impedimento",
    href: "/dashboard/issues",
    icon: MessageSquare,
  },
  { title: "Cliente", description: "Cadastrar um novo perfil de cliente", href: "/dashboard/clients", icon: Users },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl leading-none">Ações rápidas</CardTitle>
        <CardDescription>Atalhos para as tarefas mais comuns do escritório.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {actions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground group-hover:text-foreground">
                <action.icon className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-sm leading-none">{action.title}</p>
                <p className="truncate text-muted-foreground text-xs">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
