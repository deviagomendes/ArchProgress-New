"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type UpdateTenantSettingsResult,
  updateTenantSettingsAction,
} from "@/features/tenants/actions/update-tenant-settings";

const initialState: UpdateTenantSettingsResult = {};

export function TenantSettingsForm({ tenant }: { tenant: { name: string; slug: string; logo: string | null } }) {
  const [state, formAction, pending] = useActionState(updateTenantSettingsAction, initialState);

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-3">
      <div className="space-y-2">
        <Label htmlFor="tenant-name">Nome</Label>
        <Input id="tenant-name" name="name" defaultValue={tenant.name} />
        {state.error?.name && <p className="text-destructive text-xs">{state.error.name.join(", ")}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="tenant-slug">Slug</Label>
        <Input id="tenant-slug" name="slug" defaultValue={tenant.slug} />
        {state.error?.slug && <p className="text-destructive text-xs">{state.error.slug.join(", ")}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="tenant-logo">Logo URL</Label>
        <Input id="tenant-logo" name="logo" defaultValue={tenant.logo ?? ""} />
        {state.error?.logo && <p className="text-destructive text-xs">{state.error.logo.join(", ")}</p>}
      </div>
      <div className="flex items-center gap-3 md:col-span-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar escritório"}
        </Button>
        {state.success && <p className="text-emerald-600 text-xs">Dados atualizados.</p>}
        {state.error?._form && <p className="text-destructive text-xs">{state.error._form.join(", ")}</p>}
      </div>
    </form>
  );
}
