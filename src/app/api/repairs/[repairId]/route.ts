import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { updateRepairSchema } from "@/lib/validation";
import { deleteSupabaseDocument } from "@/lib/storage";

interface RouteContext {
  params: Promise<{ repairId: string }>;
}

export async function PATCH(req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { repairId } = await context.params;
  const existing = await prisma.repairEntry.findFirst({
    where: { id: repairId, product: { ownerId: user.id } },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Repair entry not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = updateRepairSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid repair update." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const repair = await prisma.repairEntry.update({
      where: { id: repairId },
      data: {
        ...(data.repairDate !== undefined
          ? { repairDate: new Date(data.repairDate) }
          : {}),
        ...(data.problem !== undefined ? { problem: data.problem } : {}),
        ...(data.workPerformed !== undefined
          ? { workPerformed: data.workPerformed }
          : {}),
        ...(data.partsReplaced !== undefined
          ? { partsReplaced: data.partsReplaced || null }
          : {}),
        ...(data.technicianOrShop !== undefined
          ? { technicianOrShop: data.technicianOrShop || null }
          : {}),
        ...(data.cost !== undefined ? { cost: data.cost } : {}),
        ...(data.currency !== undefined
          ? { currency: data.currency.toUpperCase() }
          : {}),
      },
    });

    return NextResponse.json({ repair });
  } catch (error) {
    console.error("Update repair error:", error);
    return NextResponse.json(
      { error: "Could not update repair entry." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { repairId } = await context.params;
  const existing = await prisma.repairEntry.findFirst({
    where: { id: repairId, product: { ownerId: user.id } },
    include: { documents: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Repair entry not found." }, { status: 404 });
  }

  // Clean up any external Supabase Storage objects
  for (const doc of existing.documents) {
    if (doc.storageProvider === "SUPABASE" && doc.storagePath) {
      await deleteSupabaseDocument(doc.storagePath).catch(() => {});
    }
  }

  await prisma.repairEntry.delete({ where: { id: repairId } });
  return NextResponse.json({ ok: true });
}
