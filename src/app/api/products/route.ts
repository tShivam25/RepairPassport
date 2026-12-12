import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createProductSchema } from "@/lib/validation";
import { generateShareToken } from "@/lib/qr";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      shareLinks: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      repairs: {
        orderBy: { repairDate: "desc" },
        select: {
          id: true,
          repairDate: true,
          status: true,
        },
      },
    },
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product details." },
        { status: 400 }
      );
    }

    const { category, brand, model, nickname, serialNumber, purchaseDate, notes } =
      parsed.data;

    const product = await prisma.product.create({
      data: {
        ownerId: user.id,
        category,
        brand,
        model,
        nickname: nickname || null,
        serialNumber: serialNumber || null,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        notes: notes || null,
        shareLinks: {
          create: {
            token: generateShareToken(),
            isActive: true,
            showCost: false,
            showShopName: true,
            showDocuments: true,
            showSerialNumber: false,
            showNotes: false,
          },
        },
      },
      include: {
        shareLinks: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        repairs: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Could not register product." },
      { status: 500 }
    );
  }
}
