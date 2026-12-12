import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package, QrCode, Wrench } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AddProductModal from "@/components/AddProductModal";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CATEGORY_LABELS, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const products = await prisma.product.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      shareLinks: { orderBy: { createdAt: "desc" }, take: 1 },
      repairs: {
        orderBy: { repairDate: "desc" },
        select: { id: true, repairDate: true },
      },
    },
  });

  const totalRepairs = products.reduce((sum, p) => sum + p.repairs.length, 0);
  const activeLinks = products.filter((p) => p.shareLinks[0]?.isActive).length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">
              Your Repair Passports
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Welcome back, {user.name}. Register products, log repairs, and control
              QR sharing.
            </p>
          </div>
          <AddProductModal />
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Package className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold text-navy-900">{products.length}</p>
              <p className="text-xs font-medium text-slate-500">Registered Products</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold text-navy-900">{totalRepairs}</p>
              <p className="text-xs font-medium text-slate-500">Repair Entries Logged</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold text-navy-900">{activeLinks}</p>
              <p className="text-xs font-medium text-slate-500">Active QR Share Links</p>
            </div>
          </div>
        </div>

        {/* Product List */}
        <section className="mt-8">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Package className="mx-auto h-12 w-12 text-slate-300" />
              <h2 className="mt-4 text-lg font-semibold text-navy-900">
                No products registered yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Add your first phone, laptop, or home appliance to generate a unique
                QR code and begin tracking its repair history.
              </p>
              <div className="mt-5">
                <AddProductModal />
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const share = product.shareLinks[0];
                const lastRepair = product.repairs[0];
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {CATEGORY_LABELS[product.category]}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            share?.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {share?.isActive ? "QR Active" : "QR Paused"}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-navy-900 group-hover:text-brand-700">
                        {product.brand} {product.model}
                      </h3>
                      {product.nickname && (
                        <p className="text-sm text-slate-500">{product.nickname}</p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                      <div>
                        <p className="font-semibold text-navy-900">
                          {product.repairs.length}{" "}
                          {product.repairs.length === 1 ? "repair" : "repairs"}
                        </p>
                        <p className="text-slate-500">
                          {lastRepair
                            ? `Last: ${formatDate(lastRepair.repairDate)}`
                            : "No repairs yet"}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
