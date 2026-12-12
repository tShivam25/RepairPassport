"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Trash2,
  Upload,
  Wrench,
  Calendar,
  Building2,
  DollarSign,
  PackageCheck,
} from "lucide-react";
import type { RepairStatus } from "@prisma/client";
import StatusBadge from "./StatusBadge";
import { formatBytes, formatCurrency, formatDate } from "@/lib/utils";

export interface SerializedDocument {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: "DATABASE" | "SUPABASE";
  uploadedAt: string;
}

export interface SerializedRepair {
  id: string;
  repairDate: string;
  problem: string;
  workPerformed: string;
  partsReplaced: string | null;
  technicianOrShop: string | null;
  cost: string | null;
  currency: string;
  status: RepairStatus;
  confirmedBy: { name: string; businessName: string | null } | null;
  documents: SerializedDocument[];
}

interface ProductTimelineClientProps {
  productId: string;
  repairs: SerializedRepair[];
}

export default function ProductTimelineClient({
  productId,
  repairs,
}: ProductTimelineClientProps) {
  const router = useRouter();
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [deletingRepairId, setDeletingRepairId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleFileUpload(repairId: string, file: File) {
    setError("");
    setUploadingId(repairId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/repairs/${repairId}/documents`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not upload document.");
        return;
      }
      router.refresh();
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleDeleteRepair(repairId: string) {
    if (!window.confirm("Delete this repair entry and all attached bills?")) {
      return;
    }
    setDeletingRepairId(repairId);
    setError("");
    try {
      const res = await fetch(`/api/repairs/${repairId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not delete repair entry.");
        return;
      }
      router.refresh();
    } finally {
      setDeletingRepairId(null);
    }
  }

  async function handleDeleteProduct() {
    if (
      !window.confirm(
        "Permanently delete this product, its repair history, and QR link?"
      )
    ) {
      return;
    }
    const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {repairs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Wrench className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-navy-900">
            No repairs recorded yet
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Click <strong>Add Repair Entry</strong> above to start building this
            product&apos;s chronological repair timeline.
          </p>
        </div>
      ) : (
        <ol className="relative space-y-5 border-l-2 border-brand-200 pl-6">
          {repairs.map((repair) => (
            <li key={repair.id} className="relative">
              <span className="absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-brand-600 bg-white" />

              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(repair.repairDate)}
                      </span>
                      <StatusBadge status={repair.status} />
                    </div>
                    <h3 className="text-base font-bold text-navy-900">
                      {repair.problem}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleDeleteRepair(repair.id)}
                    disabled={deletingRepairId === repair.id}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    title="Delete repair entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  {repair.workPerformed}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
                  {repair.partsReplaced && (
                    <span className="inline-flex items-center gap-1.5">
                      <PackageCheck className="h-3.5 w-3.5 text-brand-600" />
                      <strong>Parts:</strong> {repair.partsReplaced}
                    </span>
                  )}
                  {repair.technicianOrShop && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-brand-600" />
                      {repair.technicianOrShop}
                    </span>
                  )}
                  {repair.cost !== null && (
                    <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                      <DollarSign className="h-3.5 w-3.5 text-brand-600" />
                      {formatCurrency(repair.cost, repair.currency)}
                    </span>
                  )}
                </div>

                {/* Documents Section */}
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Supporting Documents ({repair.documents.length})
                    </span>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingId === repair.id ? "Uploading…" : "Attach Bill / Receipt"}
                      <input
                        type="file"
                        accept="application/pdf,image/png,image/jpeg,image/webp"
                        className="sr-only"
                        disabled={uploadingId === repair.id}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleFileUpload(repair.id, file);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                  </div>

                  {repair.documents.length > 0 && (
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {repair.documents.map((doc) => (
                        <li key={doc.id}>
                          <a
                            href={`/api/documents/${doc.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 transition hover:bg-brand-100"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span className="max-w-[180px] truncate">{doc.fileName}</span>
                            <span className="text-brand-600/80">
                              ({formatBytes(doc.sizeBytes)})
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}

      <div className="pt-6">
        <button
          onClick={handleDeleteProduct}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete this product passport
        </button>
      </div>
    </div>
  );
}
