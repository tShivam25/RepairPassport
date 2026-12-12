import Link from "next/link";
import {
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Hash,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/db";
import StatusBadge from "@/components/StatusBadge";
import {
  CATEGORY_LABELS,
  formatBytes,
  formatCurrency,
  formatDate,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PublicPassportPageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicPassportPage({
  params,
}: PublicPassportPageProps) {
  const { token } = await params;

  const shareLink = await prisma.shareLink.findUnique({
    where: { token },
    include: {
      product: {
        include: {
          repairs: {
            orderBy: { repairDate: "desc" },
            include: {
              documents: {
                select: {
                  id: true,
                  fileName: true,
                  mimeType: true,
                  sizeBytes: true,
                  uploadedAt: true,
                },
              },
              confirmedBy: {
                select: { name: true, businessName: true },
              },
            },
          },
        },
      },
    },
  });

  const expired =
    shareLink?.expiresAt && shareLink.expiresAt.getTime() < Date.now();

  if (!shareLink || !shareLink.isActive || expired) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-12 w-12 text-amber-500" />
          <h1 className="mt-4 text-xl font-bold text-navy-900">
            Passport Link Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {expired
              ? "This Repair Passport share link has expired."
              : "This link is invalid or sharing has been paused by the product owner."}
          </p>
          <Link href="/" className="btn-primary mt-6">
            Visit Repair Passport
          </Link>
        </div>
      </div>
    );
  }

  const { product } = shareLink;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Minimal Header */}
      <header className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <ShieldCheck className="h-5 w-5 text-brand-300" />
            <span>Repair Passport</span>
          </Link>
          <span className="rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-medium text-brand-100">
            Shared View (Read-Only)
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Product Summary Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200">
            {CATEGORY_LABELS[product.category]}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
            {product.brand} {product.model}
          </h1>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600">
            {product.purchaseDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-brand-600" />
                Purchased {formatDate(product.purchaseDate)}
              </span>
            )}
            {shareLink.showSerialNumber && product.serialNumber && (
              <span className="inline-flex items-center gap-1.5">
                <Hash className="h-4 w-4 text-brand-600" />
                Serial: {product.serialNumber}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-4 w-4 text-brand-600" />
              {product.repairs.length}{" "}
              {product.repairs.length === 1 ? "repair entry" : "repair entries"}
            </span>
          </div>
          {shareLink.showNotes && product.notes && (
            <p className="mt-3 rounded-lg bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
              {product.notes}
            </p>
          )}
        </section>

        {/* Chronological Repair Timeline */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-bold text-navy-900">
            Repair History Timeline
          </h2>

          {product.repairs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <Wrench className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm text-slate-600">
                No repair entries have been logged for this product yet.
              </p>
            </div>
          ) : (
            <ol className="relative space-y-5 border-l-2 border-brand-200 pl-6">
              {product.repairs.map((repair) => (
                <li key={repair.id} className="relative">
                  <span className="absolute -left-[33px] top-5 h-4 w-4 rounded-full border-2 border-brand-600 bg-white" />
                  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(repair.repairDate)}
                      </span>
                      <StatusBadge status={repair.status} />
                    </div>

                    <h3 className="mt-2 text-base font-bold text-navy-900">
                      {repair.problem}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {repair.workPerformed}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
                      {repair.partsReplaced && (
                        <span className="inline-flex items-center gap-1.5">
                          <PackageCheck className="h-3.5 w-3.5 text-brand-600" />
                          <strong>Parts:</strong> {repair.partsReplaced}
                        </span>
                      )}
                      {shareLink.showShopName && repair.technicianOrShop && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-brand-600" />
                          {repair.technicianOrShop}
                        </span>
                      )}
                      {shareLink.showCost && repair.cost !== null && (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                          <DollarSign className="h-3.5 w-3.5 text-brand-600" />
                          {formatCurrency(repair.cost.toString(), repair.currency)}
                        </span>
                      )}
                    </div>

                    {shareLink.showDocuments && repair.documents.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Attached Documents
                        </p>
                        <ul className="flex flex-wrap gap-2">
                          {repair.documents.map((doc) => (
                            <li key={doc.id}>
                              <a
                                href={`/api/documents/${doc.id}?token=${encodeURIComponent(
                                  token
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                <span className="max-w-[200px] truncate">
                                  {doc.fileName}
                                </span>
                                <span className="text-brand-600/80">
                                  ({formatBytes(doc.sizeBytes)})
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Transparency Disclaimer */}
        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
          <strong className="text-navy-900">Trust &amp; Transparency Notice:</strong>{" "}
          Only fields permitted by the product owner are shown above.{" "}
          <em>Repair Passport</em> is a digital record-keeping platform—a QR code
          does not prove a repair occurred, and attached documents are not
          automatically authenticated.
        </section>
      </main>
    </div>
  );
}
