"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

interface AddRepairModalProps {
  productId: string;
  isRepairer: boolean;
}

export default function AddRepairModal({
  productId,
  isRepairer,
}: AddRepairModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const [repairDate, setRepairDate] = useState(today);
  const [problem, setProblem] = useState("");
  const [workPerformed, setWorkPerformed] = useState("");
  const [partsReplaced, setPartsReplaced] = useState("");
  const [technicianOrShop, setTechnicianOrShop] = useState("");
  const [cost, setCost] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [confirmAsRepairer, setConfirmAsRepairer] = useState(isRepairer);

  function reset() {
    setRepairDate(today);
    setProblem("");
    setWorkPerformed("");
    setPartsReplaced("");
    setTechnicianOrShop("");
    setCost("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/products/${productId}/repairs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repairDate,
          problem,
          workPerformed,
          partsReplaced: partsReplaced || null,
          technicianOrShop: technicianOrShop || null,
          cost: cost === "" ? null : Number(cost),
          currency,
          confirmAsRepairer: isRepairer ? confirmAsRepairer : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not add repair entry.");
        return;
      }

      reset();
      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <Plus className="h-4 w-4" />
        Add Repair Entry
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  Add Repair / Service Entry
                </h2>
                <p className="text-sm text-slate-500">
                  You can attach a bill or receipt right after saving.
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Repair Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={repairDate}
                    onChange={(e) => setRepairDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Shop / Technician (optional)
                  </label>
                  <input
                    type="text"
                    value={technicianOrShop}
                    onChange={(e) => setTechnicianOrShop(e.target.value)}
                    placeholder="e.g. CityFix Service Lab"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Problem / Issue *
                </label>
                <input
                  type="text"
                  required
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="e.g. Keyboard keys unresponsive"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Work Performed *
                </label>
                <textarea
                  rows={3}
                  required
                  value={workPerformed}
                  onChange={(e) => setWorkPerformed(e.target.value)}
                  placeholder="Describe the repair, diagnostics, or maintenance completed…"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Parts Replaced (optional)
                </label>
                <input
                  type="text"
                  value={partsReplaced}
                  onChange={(e) => setPartsReplaced(e.target.value)}
                  placeholder="e.g. OEM Keyboard Assembly"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Repair Cost (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder="0.00"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="input-field"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
              </div>

              {isRepairer && (
                <label className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                  <input
                    type="checkbox"
                    checked={confirmAsRepairer}
                    onChange={(e) => setConfirmAsRepairer(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    Mark this entry as <strong>Repairer Confirmed</strong> under
                    your authorized repairer account.
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? "Saving…" : "Save Repair Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
