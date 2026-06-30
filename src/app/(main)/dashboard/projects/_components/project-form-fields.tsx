"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectDetailDTO } from "@/features/projects/types";

import { emptyProjectFormValues, type ProjectFormValues, toDateInputValue } from "./project-form-utils";
import { PROJECT_TYPE_LABELS } from "./project-utils";

interface Props {
  defaultValues?: ProjectDetailDTO | null;
  errors?: Record<string, string[] | undefined>;
}

export function ProjectFormFields({ defaultValues, errors }: Props) {
  const [values, setValues] = useState<ProjectFormValues>(() => {
    if (!defaultValues) return emptyProjectFormValues;
    return {
      name: defaultValues.name ?? "",
      description: defaultValues.description ?? "",
      code: defaultValues.code ?? "",
      projectType: defaultValues.projectType ?? "",
      estimatedBudget: defaultValues.estimatedBudget ?? "",
      actualCost: defaultValues.actualCost ?? "",
      currency: defaultValues.currency ?? "BRL",
      areaM2: defaultValues.areaM2 ?? "",
      startDate: toDateInputValue(defaultValues.startDate),
      expectedEndDate: toDateInputValue(defaultValues.expectedEndDate),
      actualEndDate: toDateInputValue(defaultValues.actualEndDate),
      address: {
        postalCode: defaultValues.address?.postalCode ?? "",
        street: defaultValues.address?.street ?? "",
        number: defaultValues.address?.number ?? "",
        complement: defaultValues.address?.complement ?? "",
        neighborhood: defaultValues.address?.neighborhood ?? "",
        city: defaultValues.address?.city ?? "",
        state: defaultValues.address?.state ?? "",
        country: defaultValues.address?.country ?? "BR",
        formattedAddress: defaultValues.address?.formattedAddress ?? "",
        latitude: defaultValues.address?.latitude?.toString() ?? "",
        longitude: defaultValues.address?.longitude?.toString() ?? "",
      },
    };
  });

  const updateField = <K extends keyof ProjectFormValues>(field: K, value: ProjectFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field: keyof ProjectFormValues["address"], value: string) => {
    setValues((prev) => ({ ...prev, address: { ...prev.address, [field]: value } }));
  };

  const fieldError = (name: string) => {
    const messages = errors?.[name];
    if (!messages) return null;
    return <p className="text-destructive text-xs">{messages.join(", ")}</p>;
  };

  return (
    <div className="space-y-5">
      {/* Dados Gerais */}
      <section className="space-y-3">
        <h3 className="font-medium text-sm">Dados Gerais</h3>
        <div className="grid gap-3">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              name="name"
              value={values.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />
            {fieldError("name")}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              value={values.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Código interno</Label>
              <Input
                id="code"
                name="code"
                value={values.code}
                onChange={(e) => updateField("code", e.target.value)}
                placeholder="Ex: PRJ-2025-001"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="projectType">Tipo de projeto</Label>
              <Select value={values.projectType} onValueChange={(value) => updateField("projectType", value)}>
                <SelectTrigger id="projectType">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Nenhum</SelectItem>
                  {Object.entries(PROJECT_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="projectType" value={values.projectType} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="areaM2">Área (m²)</Label>
            <Input
              id="areaM2"
              name="areaM2"
              type="number"
              step="0.01"
              value={values.areaM2}
              onChange={(e) => updateField("areaM2", e.target.value)}
            />
          </div>
        </div>
      </section>

      <Separator />

      {/* Localização */}
      <section className="space-y-3">
        <h3 className="font-medium text-sm">Localização</h3>
        <div className="grid gap-3">
          <div className="space-y-2">
            <Label htmlFor="address.formattedAddress">Endereço formatado</Label>
            <Input
              id="address.formattedAddress"
              name="address.formattedAddress"
              value={values.address.formattedAddress}
              onChange={(e) => updateAddress("formattedAddress", e.target.value)}
              placeholder="Ex: Rua Exemplo, 123 — São Paulo/SP"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address.street">Logradouro</Label>
              <Input
                id="address.street"
                name="address.street"
                value={values.address.street}
                onChange={(e) => updateAddress("street", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.number">Número</Label>
              <Input
                id="address.number"
                name="address.number"
                value={values.address.number}
                onChange={(e) => updateAddress("number", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address.complement">Complemento</Label>
              <Input
                id="address.complement"
                name="address.complement"
                value={values.address.complement}
                onChange={(e) => updateAddress("complement", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.neighborhood">Bairro</Label>
              <Input
                id="address.neighborhood"
                name="address.neighborhood"
                value={values.address.neighborhood}
                onChange={(e) => updateAddress("neighborhood", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="address.city">Cidade</Label>
              <Input
                id="address.city"
                name="address.city"
                value={values.address.city}
                onChange={(e) => updateAddress("city", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.state">UF</Label>
              <Input
                id="address.state"
                name="address.state"
                value={values.address.state}
                onChange={(e) => updateAddress("state", e.target.value)}
                placeholder="SP"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.postalCode">CEP</Label>
              <Input
                id="address.postalCode"
                name="address.postalCode"
                value={values.address.postalCode}
                onChange={(e) => updateAddress("postalCode", e.target.value)}
                placeholder="00000-000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address.country">País</Label>
            <Input
              id="address.country"
              name="address.country"
              value={values.address.country}
              onChange={(e) => updateAddress("country", e.target.value)}
              placeholder="BR"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address.latitude">Latitude</Label>
              <Input
                id="address.latitude"
                name="address.latitude"
                type="number"
                step="any"
                value={values.address.latitude}
                onChange={(e) => updateAddress("latitude", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.longitude">Longitude</Label>
              <Input
                id="address.longitude"
                name="address.longitude"
                type="number"
                step="any"
                value={values.address.longitude}
                onChange={(e) => updateAddress("longitude", e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Planejamento */}
      <section className="space-y-3">
        <h3 className="font-medium text-sm">Planejamento</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="startDate">Data de início</Label>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              value={values.startDate}
              onChange={(e) => updateField("startDate", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expectedEndDate">Término previsto</Label>
            <Input
              id="expectedEndDate"
              name="expectedEndDate"
              type="date"
              value={values.expectedEndDate}
              onChange={(e) => updateField("expectedEndDate", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="actualEndDate">Término real</Label>
            <Input
              id="actualEndDate"
              name="actualEndDate"
              type="date"
              value={values.actualEndDate}
              onChange={(e) => updateField("actualEndDate", e.target.value)}
            />
          </div>
        </div>
      </section>

      <Separator />

      {/* Financeiro */}
      <section className="space-y-3">
        <h3 className="font-medium text-sm">Financeiro</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="estimatedBudget">Orçamento estimado</Label>
            <Input
              id="estimatedBudget"
              name="estimatedBudget"
              type="number"
              step="0.01"
              min="0"
              value={values.estimatedBudget}
              onChange={(e) => updateField("estimatedBudget", e.target.value)}
              placeholder="0,00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Moeda</Label>
            <Select value={values.currency} onValueChange={(value) => updateField("currency", value)}>
              <SelectTrigger id="currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BRL">BRL (R$)</SelectItem>
                <SelectItem value="USD">USD (US$)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
              </SelectContent>
            </Select>
            <input type="hidden" name="currency" value={values.currency} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="actualCost">Custo real</Label>
          <Input
            id="actualCost"
            name="actualCost"
            type="number"
            step="0.01"
            min="0"
            value={values.actualCost}
            onChange={(e) => updateField("actualCost", e.target.value)}
            placeholder="0,00"
          />
        </div>
      </section>
    </div>
  );
}
