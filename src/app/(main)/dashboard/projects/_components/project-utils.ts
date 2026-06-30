import type { AddressDTO } from "@/features/projects/types";

export const PROJECT_TYPE_LABELS: Record<string, string> = {
  RESIDENTIAL: "Residencial",
  COMMERCIAL: "Comercial",
  INDUSTRIAL: "Industrial",
  RENOVATION: "Reforma",
  INTERIOR_DESIGN: "Design de Interiores",
  OTHER: "Outro",
};

export function formatProjectTypeLabel(type: string | null): string {
  if (!type) return "—";
  return PROJECT_TYPE_LABELS[type] ?? type;
}

export function formatDateBR(date: string | null | undefined): string {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR");
}

export function formatCurrencyBRL(value: string | number | null | undefined, opts?: { compact?: boolean }): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return "—";

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: opts?.compact ? "compact" : "standard",
  }).format(num);
}

export function formatAddressCityState(address: AddressDTO | null): string {
  if (!address) return "—";
  const parts = [address.city, address.state].filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : "—";
}

export function formatAddressFull(address: AddressDTO | null): string {
  if (!address) return "—";
  if (address.formattedAddress) return address.formattedAddress;

  const line1 = [address.street, address.number].filter(Boolean).join(", ");
  const line2 = [address.complement, address.neighborhood].filter(Boolean).join(" — ");
  const line3 = [address.city, address.state, address.postalCode, address.country].filter(Boolean).join(" — ");

  return [line1, line2, line3].filter(Boolean).join("\n");
}
