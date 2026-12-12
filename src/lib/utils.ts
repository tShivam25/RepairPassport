import type { ProductCategory, RepairStatus } from "@prisma/client";

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  PHONE: "Mobile Phone",
  LAPTOP: "Laptop",
  TABLET: "Tablet",
  REFRIGERATOR: "Refrigerator",
  AIR_CONDITIONER: "Air Conditioner",
  WASHING_MACHINE: "Washing Machine",
  TELEVISION: "Television",
  OTHER: "Other Product",
};

export const STATUS_META: Record<
  RepairStatus,
  { label: string; description: string; classes: string }
> = {
  OWNER_REPORTED: {
    label: "Owner Reported",
    description: "Entered manually by the product owner.",
    classes: "bg-slate-100 text-slate-700 border-slate-300",
  },
  DOCUMENT_SUPPORTED: {
    label: "Document Supported",
    description:
      "A supporting bill or receipt is attached. Attachment does not automatically prove authenticity.",
    classes: "bg-brand-50 text-brand-700 border-brand-200",
  },
  REPAIRER_CONFIRMED: {
    label: "Repairer Confirmed",
    description: "Submitted or confirmed by an authorized repairer account.",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function formatDate(input: Date | string | null | undefined): string {
  if (!input) return "—";
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatCurrency(
  amount: number | string | null | undefined,
  currency = "USD"
): string {
  if (amount === null || amount === undefined || amount === "") return "—";
  const num = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(num)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
