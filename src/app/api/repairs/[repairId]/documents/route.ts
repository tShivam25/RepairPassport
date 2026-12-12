import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { uploadRepairDocument } from "@/lib/storage";
import { ALLOWED_DOC_MIME_TYPES, MAX_DOC_SIZE_BYTES } from "@/lib/validation";
import { RepairStatus } from "@prisma/client";

interface RouteContext {
  params: Promise<{ repairId: string }>;
}

export async function POST(req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { repairId } = await context.params;
  const repair = await prisma.repairEntry.findFirst({
    where: { id: repairId, product: { ownerId: user.id } },
    select: { id: true, status: true },
  });
  if (!repair) {
    return NextResponse.json({ error: "Repair entry not found." }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a document file to upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_DOC_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PDF, PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_DOC_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const stored = await uploadRepairDocument({
      repairEntryId: repair.id,
      fileName: file.name,
      mimeType: file.type,
      buffer,
    });

    const document = await prisma.repairDocument.create({
      data: {
        repairEntryId: repair.id,
        fileName: file.name.slice(0, 180),
        mimeType: file.type,
        sizeBytes: file.size,
        storageProvider: stored.storageProvider,
        storagePath: stored.storagePath,
        fileData: stored.fileData,
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        storageProvider: true,
        uploadedAt: true,
      },
    });

    // Upgrade status from OWNER_REPORTED -> DOCUMENT_SUPPORTED automatically
    // (Keep REPAIRER_CONFIRMED intact if already confirmed by a repairer.)
    if (repair.status === RepairStatus.OWNER_REPORTED) {
      await prisma.repairEntry.update({
        where: { id: repair.id },
        data: { status: RepairStatus.DOCUMENT_SUPPORTED },
      });
    }

    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    console.error("Upload document error:", error);
    return NextResponse.json(
      { error: "Could not upload document. Please try again." },
      { status: 500 }
    );
  }
}
