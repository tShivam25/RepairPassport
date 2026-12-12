import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { updateShareSchema } from "@/lib/validation";
import { generateShareToken } from "@/lib/qr";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function ensureShareLink(productId: string) {
  const existing = await prisma.shareLink.findFirst({
    where: { productId },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;

  return prisma.shareLink.create({
    data: {
      productId,
      token: generateShareToken(),
      isActive: true,
      showCost: false,
      showShopName: true,
      showDocuments: true,
      showSerialNumber: false,
      showNotes: false,
    },
  });
}

export async function GET(_req: Request, context: RouteContext) {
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

  const shareLink = await ensureShareLink(productId);
  return NextResponse.json({ shareLink });
}

export async function PATCH(req: Request, context: RouteContext) {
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
    const parsed = updateShareSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid sharing settings." },
        { status: 400 }
      );
    }

    const current = await ensureShareLink(productId);
    const data = parsed.data;
    const shareLink = await prisma.shareLink.update({
      where: { id: current.id },
      data: {
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.showCost !== undefined ? { showCost: data.showCost } : {}),
        ...(data.showShopName !== undefined ? { showShopName: data.showShopName } : {}),
        ...(data.showDocuments !== undefined ? { showDocuments: data.showDocuments } : {}),
        ...(data.showSerialNumber !== undefined
          ? { showSerialNumber: data.showSerialNumber }
          : {}),
        ...(data.showNotes !== undefined ? { showNotes: data.showNotes } : {}),
        ...(data.expiresAt !== undefined
          ? { expiresAt: data.expiresAt ? new Date(data.expiresAt) : null }
          : {}),
      },
    });

    return NextResponse.json({ shareLink });
  } catch (error) {
    console.error("Update share settings error:", error);
    return NextResponse.json(
      { error: "Could not update sharing settings." },
      { status: 500 }
    );
  }
}

// POST regenerates a fresh unguessable token (revoking the old QR link immediately)
export async function POST(_req: Request, context: RouteContext) {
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

  const current = await ensureShareLink(productId);
  const shareLink = await prisma.shareLink.update({
    where: { id: current.id },
    data: {
      token: generateShareToken(),
      isActive: true,
    },
  });

  return NextResponse.json({ shareLink });
}
