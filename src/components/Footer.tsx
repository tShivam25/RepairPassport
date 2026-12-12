import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 font-medium text-navy-900">
          <ShieldCheck className="h-4 w-4 text-brand-600" />
          <span>Repair Passport</span>
        </div>
        <p className="max-w-xl text-xs leading-relaxed text-slate-500 sm:text-right">
          Digital record-keeping platform for transparency and owner-controlled
          sharing. A QR code or uploaded bill does not automatically certify
          authenticity.
        </p>
      </div>
    </footer>
  );
}
