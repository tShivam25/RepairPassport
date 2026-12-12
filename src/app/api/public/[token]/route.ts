import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

interface RouteContext {
  params: Promise<{ token: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const { token } = await context.params;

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
                select: {
                  name: true,
                  businessName: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!shareLink || !shareLink.isActive) {
    return NextResponse.json(
      { error: "This Repair Passport link is invalid or has been disabled by the owner." },
      { status: 404 }
    );
  }

  if (shareLink.expiresAt && shareLink.expiresAt.getTime() < Date.now()) {
    return NextResponse.json(
      { error: "This Repair Passport link has expired." },
      { status: 410 }
    );
  }

  const { product } = shareLink;

  return NextResponse.json({
    sharing: {
      showCost: shareLink.showCost,
      showShopName: shareLink.showShopName,
      showDocuments: shareLink.showDocuments,
      showSerialNumber: shareLink.showSerialNumber,
      showNotes: shareLink.showNotes,
      expiresAt: shareLink.expiresAt,
    },
    product: {
      category: product.category,
      brand: product.brand,
      model: product.model,
      nickname: product.nickname,
      purchaseDate: product.purchaseDate,
      serialNumber: shareLink.showSerialNumber ? product.serialNumber : null,
      notes: shareLink.showNotes ? product.notes : null,
      repairs: product.repairs.map((r) => ({
        id: r.id,
        repairDate: r.repairDate,
        problem: r.problem,
        workPerformed: r.workPerformed,
        partsReplaced: r.partsReplaced,
        technicianOrShop: shareLink.showShopName ? r.technicianOrShop : null,
        cost: shareLink.showCost ? r.cost : null,
        currency: shareLink.showCost ? r.currency : null,
        status: r.status,
        confirmedBy: r.confirmedBy,
        documents: shareLink.showDocuments ? r.documents : [],
      })),
    },
  });
}
