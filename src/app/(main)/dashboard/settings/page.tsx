import { Bell, Monitor, Palette } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { LayoutControls } from "../_components/sidebar/layout-controls";
import { ThemeSwitcher } from "../_components/sidebar/theme-switcher";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Configurações</h1>
        <p className="text-muted-foreground text-sm">Personalize a experiência do seu escritório no ArchProgress.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
