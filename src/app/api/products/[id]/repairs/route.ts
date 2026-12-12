import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createRepairSchema } from "@/lib/validation";
import { RepairStatus } from "@prisma/client";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: productId } = await context.params;
  const product = await prisma.product.findFirst({
    where: { id: productId, ownerId: user.id },
    select: { id: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = createRepairSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid repair entry." },
        { status: 400 }
      );
    }

    const {
      repairDate,
      problem,
      workPerformed,
      partsReplaced,
      technicianOrShop,
      cost,
      currency,
      confirmAsRepairer,
    } = parsed.data;

    const isRepairerConfirmed = user.role === "REPAIRER" && confirmAsRepairer;

    const repair = await prisma.repairEntry.create({
      data: {
        productId,
        repairDate: new Date(repairDate),
        problem,
        workPerformed,
        partsReplaced: partsReplaced || null,
        technicianOrShop:
          technicianOrShop || (isRepairerConfirmed ? user.businessName || user.name : null),
        cost: cost !== null && cost !== undefined ? cost : null,
        currency: currency.toUpperCase(),
        status: isRepairerConfirmed
          ? RepairStatus.REPAIRER_CONFIRMED
          : RepairStatus.OWNER_REPORTED,
        confirmedById: isRepairerConfirmed ? user.id : null,
      },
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
        },
        confirmedBy: {
          select: { id: true, name: true, businessName: true },
        },
      },
    });

    return NextResponse.json({ repair }, { status: 201 });
  } catch (error) {
    console.error("Create repair error:", error);
    return NextResponse.json(
      { error: "Could not add repair entry." },
      { status: 500 }
    );
  }
}
