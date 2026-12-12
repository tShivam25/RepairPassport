import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Hash } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AddRepairModal from "@/components/AddRepairModal";
import ShareSettingsPanel from "@/components/ShareSettingsPanel";
import ProductTimelineClient from "@/components/ProductTimelineClient";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateShareToken } from "@/lib/qr";
import { CATEGORY_LABELS, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { id, ownerId: user.id },
    include: {
      shareLinks: { orderBy: { createdAt: "desc" }, take: 1 },
      repairs: {
        orderBy: { repairDate: "desc" },
        include: {
          documents: {
            select: {
              id: true,
              fileName: true,
              mimeType: true,
              sizeBytes: true,
              storageProvider: true,
              uploadedAt: true,
            },
            orderBy: { uploadedAt: "desc" },
          },
          confirmedBy: {
            select: { name: true, businessName: true },
          },
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  let shareLink = product.shareLinks[0];
  if (!shareLink) {
    shareLink = await prisma.shareLink.create({
      data: {
        productId: product.id,
        token: generateShareToken(),
        isActive: true,
      },
    });
  }

  const serializedRepairs = product.repairs.map((r) => ({
    id: r.id,
    repairDate: r.repairDate.toISOString(),
    problem: r.problem,
    workPerformed: r.workPerformed,
    partsReplaced: r.partsReplaced,
    technicianOrShop: r.technicianOrShop,
    cost: r.cost !== null ? r.cost.toString() : null,
    currency: r.currency,
    status: r.status,
    confirmedBy: r.confirmedBy,
    documents: r.documents.map((d) => ({
      id: d.id,
      fileName: d.fileName,
      mimeType: d.mimeType,
      sizeBytes: d.sizeBytes,
      storageProvider: d.storageProvider,
      uploadedAt: d.uploadedAt.toISOString(),
    })),
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Product Header */}
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200">
              {CATEGORY_LABELS[product.category]}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-navy-900">
              {product.brand} {product.model}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
              {product.nickname && <span>Nickname: {product.nickname}</span>}
              {product.purchaseDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Purchased {formatDate(product.purchaseDate)}
                </span>
              )}
              {product.serialNumber && (
                <span className="inline-flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5" />
                  Serial: {product.serialNumber}
                </span>
              )}
            </div>
            {product.notes && (
              <p className="mt-2 text-sm text-slate-600">{product.notes}</p>
            )}
          </div>

          <div className="shrink-0">
            <AddRepairModal
              productId={product.id}
              isRepairer={user.role === "REPAIRER"}
            />
          </div>
        </div>

        {/* Main 2-column layout: Timeline + QR / Sharing Panel */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-navy-900">
              Repair Timeline ({serializedRepairs.length})
            </h2>
            <ProductTimelineClient
              productId={product.id}
              repairs={serializedRepairs}
            />
          </div>

          <div className="lg:col-span-1">
            <ShareSettingsPanel
              productId={product.id}
              initialShare={{
                id: shareLink.id,
                token: shareLink.token,
                isActive: shareLink.isActive,
                showCost: shareLink.showCost,
                showShopName: shareLink.showShopName,
                showDocuments: shareLink.showDocuments,
                showSerialNumber: shareLink.showSerialNumber,
                showNotes: shareLink.showNotes,
                expiresAt: shareLink.expiresAt
                  ? shareLink.expiresAt.toISOString()
                  : null,
              }}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
