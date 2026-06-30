import { Bell, Building2, Monitor, Palette, ShieldCheck, UserPlus, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getTenantSettings } from "@/features/tenants/queries/get-tenant-admin";
import { requireInternal, requireRole } from "@/lib/permissions";
import { resolveInternalContext } from "@/lib/tenant/resolve-context";

import { LayoutControls } from "../_components/sidebar/layout-controls";
import { ThemeSwitcher } from "../_components/sidebar/theme-switcher";
import { InviteInternalUserForm } from "./_components/invite-internal-user-form";
import { RevokeInvitationButton } from "./_components/revoke-invitation-button";
import { TenantSettingsForm } from "./_components/tenant-settings-form";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  MEMBER: "Membro",
  VIEWER: "Leitor",
};

const INVITE_TYPE_LABELS: Record<string, string> = {
  INTERNAL: "Equipe",
  CLIENT: "Cliente",
};

export default async function SettingsPage() {
  const ctx = await resolveInternalContext();
  requireInternal(ctx);
  requireRole(ctx, "ADMIN");

  const tenant = await getTenantSettings(ctx);

  if (!tenant) {
    throw new Error("Escritório não encontrado.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Configurações</h1>
        <p className="text-muted-foreground text-sm">Personalize a experiência do seu escritório no ArchProgress.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Building2 className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Escritório</CardTitle>
            </div>
            <CardDescription>Dados básicos usados no dashboard e nos convites.</CardDescription>
          </CardHeader>
          <CardContent>
            <TenantSettingsForm tenant={tenant} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <UserPlus className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Convidar equipe</CardTitle>
            </div>
            <CardDescription>Gere um link para adicionar um colaborador ao escritório.</CardDescription>
          </CardHeader>
          <CardContent>
            <InviteInternalUserForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Users className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Usuários internos</CardTitle>
            </div>
            <CardDescription>Membros ativos vinculados ao escritório.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tenant.membership.map((member) => (
              <div key={member.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-sm">{member.user.name ?? member.user.email}</p>
                  <p className="truncate text-muted-foreground text-xs">{member.user.email}</p>
                </div>
                <Badge variant={member.active ? "outline" : "secondary"}>
                  {ROLE_LABELS[member.role] ?? member.role}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <ShieldCheck className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Convites pendentes</CardTitle>
            </div>
            <CardDescription>Links ativos ainda não aceitos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tenant.invitation.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum convite pendente.</p>
            ) : (
              tenant.invitation.map((invitation) => (
                <div key={invitation.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm">{invitation.email}</p>
                    <p className="text-muted-foreground text-xs">
                      {INVITE_TYPE_LABELS[invitation.type] ?? invitation.type} · expira em{" "}
                      {invitation.expiresAt.toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <RevokeInvitationButton invitationId={invitation.id} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Palette className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Aparência</CardTitle>
            </div>
            <CardDescription>Escolha entre tema claro, escuro ou automático.</CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSwitcher />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Monitor className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Layout</CardTitle>
            </div>
            <CardDescription>Ajuste a barra lateral e a disposição do conteúdo.</CardDescription>
          </CardHeader>
          <CardContent>
            <LayoutControls />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Bell className="size-4" />
              </div>
              <CardTitle className="text-base leading-none">Notificações</CardTitle>
            </div>
            <CardDescription>Escolha quais alertas deseja receber por e-mail.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notify-updates">Atualizações de etapas</Label>
                <p className="text-muted-foreground text-xs">Receba alertas quando uma etapa mudar de status.</p>
              </div>
              <Switch id="notify-updates" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notify-deadlines">Prazos próximos</Label>
                <p className="text-muted-foreground text-xs">Seja avisado antes de prazos importantes.</p>
              </div>
              <Switch id="notify-deadlines" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notify-clients">Novos clientes</Label>
                <p className="text-muted-foreground text-xs">
                  Receba notificação quando um cliente for vinculado a um projeto.
                </p>
              </div>
              <Switch id="notify-clients" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
