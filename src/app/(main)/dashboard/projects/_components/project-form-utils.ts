export interface ProjectFormValues {
  name: string;
  description: string;
  code: string;
  projectType: string;
  estimatedBudget: string;
  actualCost: string;
  currency: string;
  areaM2: string;
  startDate: string;
  expectedEndDate: string;
  actualEndDate: string;
  address: {
    postalCode: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    country: string;
    formattedAddress: string;
    latitude: string;
    longitude: string;
  };
}

export const emptyProjectFormValues: ProjectFormValues = {
  name: "",
  description: "",
  code: "",
  projectType: "",
  estimatedBudget: "",
  actualCost: "",
  currency: "BRL",
  areaM2: "",
  startDate: "",
  expectedEndDate: "",
  actualEndDate: "",
  address: {
    postalCode: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    country: "BR",
    formattedAddress: "",
    latitude: "",
    longitude: "",
  },
};

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function toISODateTime(dateValue: string | null): string | null {
  if (!dateValue) return null;
  const d = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function getString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function setIfPresent(formData: FormData, name: string, value: string | null | undefined) {
  if (value !== null && value !== undefined && value !== "") {
    formData.set(name, value);
  }
}

export function buildProjectFormData(source: FormData): FormData {
  const out = new FormData();

  // Dados Gerais
  out.set("name", getString(source, "name"));
  setIfPresent(out, "description", getString(source, "description"));
  setIfPresent(out, "code", getString(source, "code"));
  setIfPresent(out, "projectType", getString(source, "projectType"));
  setIfPresent(out, "areaM2", getString(source, "areaM2"));

  // Planejamento
  setIfPresent(out, "startDate", toISODateTime(getString(source, "startDate")));
  setIfPresent(out, "expectedEndDate", toISODateTime(getString(source, "expectedEndDate")));
  setIfPresent(out, "actualEndDate", toISODateTime(getString(source, "actualEndDate")));

  // Financeiro
  out.set("currency", getString(source, "currency") || "BRL");
  setIfPresent(out, "estimatedBudget", getString(source, "estimatedBudget"));
  setIfPresent(out, "actualCost", getString(source, "actualCost"));

  // Endereço
  const address = {
    postalCode: getString(source, "address.postalCode") || null,
    street: getString(source, "address.street") || null,
    number: getString(source, "address.number") || null,
    complement: getString(source, "address.complement") || null,
    neighborhood: getString(source, "address.neighborhood") || null,
    city: getString(source, "address.city") || null,
    state: getString(source, "address.state") || null,
    country: getString(source, "address.country") || "BR",
    formattedAddress: getString(source, "address.formattedAddress") || null,
    latitude: getString(source, "address.latitude") ? Number(getString(source, "address.latitude")) : null,
    longitude: getString(source, "address.longitude") ? Number(getString(source, "address.longitude")) : null,
  };

  out.set("address", JSON.stringify(address));

  return out;
}
