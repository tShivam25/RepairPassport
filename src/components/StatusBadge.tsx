import type { RepairStatus } from "@prisma/client";
import { BadgeCheck, FileText, User } from "lucide-react";
import { STATUS_META } from "@/lib/utils";

interface StatusBadgeProps {
  status: RepairStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const Icon =
    status === "REPAIRER_CONFIRMED"
      ? BadgeCheck
      : status === "DOCUMENT_SUPPORTED"
        ? FileText
        : User;

  return (
    <span
      title={meta.description}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}
