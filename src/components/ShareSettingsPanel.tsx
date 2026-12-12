"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Shield,
} from "lucide-react";

export interface ShareLinkState {
  id: string;
  token: string;
  isActive: boolean;
  showCost: boolean;
  showShopName: boolean;
  showDocuments: boolean;
  showSerialNumber: boolean;
  showNotes: boolean;
  expiresAt: string | null;
}

interface ShareSettingsPanelProps {
  productId: string;
  initialShare: ShareLinkState;
}

export default function ShareSettingsPanel({
  productId,
  initialShare,
}: ShareSettingsPanelProps) {
  const [share, setShare] = useState<ShareLinkState>(initialShare);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [qrVersion, setQrVersion] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const publicUrl = `${origin}/p/${share.token}`;

  async function updateField(patch: Partial<ShareLinkState>) {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/products/${productId}/share`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.shareLink) {
        setShare(data.shareLink);
        setMessage("Sharing preferences saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerate() {
    if (
      !window.confirm(
        "Generate a new QR code? The previous QR code and link will immediately stop working."
      )
    ) {
      return;
    }
    setRegenerating(true);
    setMessage("");
    try {
      const res = await fetch(`/api/products/${productId}/share`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.shareLink) {
        setShare(data.shareLink);
        setQrVersion((v) => v + 1);
        setMessage("New QR code generated. Previous link revoked.");
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const toggles: Array<{
    key: keyof Pick<
      ShareLinkState,
      "showShopName" | "showDocuments" | "showCost" | "showSerialNumber" | "showNotes"
    >;
    label: string;
    desc: string;
  }> = [
    {
      key: "showShopName",
      label: "Repair shop / technician name",
      desc: "Show where each service was performed.",
    },
    {
      key: "showDocuments",
      label: "Attached bills & receipts",
      desc: "Allow viewers to open uploaded documents via controlled links.",
    },
    {
      key: "showCost",
      label: "Repair cost",
      desc: "Hidden by default for privacy during resale.",
    },
    {
      key: "showSerialNumber",
      label: "Product serial number",
      desc: "Only enable if you want buyers to verify hardware ID.",
    },
    {
      key: "showNotes",
      label: "Private product notes",
      desc: "Keep personal notes hidden unless needed.",
    },
  ];

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-navy-900">QR & Sharing</h2>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            share.isActive
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}
        >
          {share.isActive ? "Active" : "Paused"}
        </span>
      </div>

      {/* QR Code Preview */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div
          className={`overflow-hidden rounded-lg bg-white p-2 shadow-sm transition ${
            share.isActive ? "opacity-100" : "opacity-40 grayscale"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/products/${productId}/qr?format=svg&v=${qrVersion}`}
            alt="Product Repair Passport QR Code"
            className="h-44 w-44"
          />
        </div>
        <p className="mt-2.5 text-center text-xs text-slate-500">
          {share.isActive
            ? "Scan to open this product's controlled Repair Passport."
            : "Sharing is currently disabled. Scans will be blocked."}
        </p>

        <div className="mt-3 flex w-full gap-2">
          <a
            href={`/api/products/${productId}/qr?format=png&download=1&v=${qrVersion}`}
            className="btn-secondary flex-1 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </a>
          <a
            href={`/api/products/${productId}/qr?format=svg&download=1&v=${qrVersion}`}
            className="btn-secondary flex-1 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </a>
        </div>
      </div>

      {/* Share Link Actions */}
      <div className="mt-4 flex gap-2">
        <button onClick={handleCopy} className="btn-primary flex-1 py-2 text-xs">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied!" : "Copy Share Link"}
        </button>
        <a
          href={`/p/${share.token}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary px-3 py-2 text-xs"
          title="Preview public passport page"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Master Toggle */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-navy-900">
              Enable public QR sharing
            </p>
            <p className="text-xs text-slate-500">
              Disable anytime to revoke access.
            </p>
          </div>
          <input
            type="checkbox"
            checked={share.isActive}
            disabled={saving}
            onChange={(e) => updateField({ isActive: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
        </label>
      </div>

      {/* Granular Visibility Toggles */}
      <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          What viewers can see
        </p>
        {toggles.map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-start justify-between gap-3"
          >
            <div>
              <p className="text-sm font-medium text-slate-800">{item.label}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={share[item.key]}
              disabled={saving}
              onChange={(e) => updateField({ [item.key]: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>
        ))}
      </div>

      {/* Regenerate Token */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="btn-secondary w-full py-2 text-xs text-slate-700"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`}
          />
          {regenerating ? "Regenerating…" : "Rotate QR Token (Revoke Old Link)"}
        </button>
      </div>

      {message && (
        <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">
          {message}
        </p>
      )}
    </aside>
  );
}
