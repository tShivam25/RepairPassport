import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createSignedDocumentUrl } from "@/lib/storage";

interface RouteContext {
  params: Promise<{ docId: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const { docId } = await context.params;
  const url = new URL(req.url);
  const shareToken = url.searchParams.get("token");

  const doc = await prisma.repairDocument.findUnique({
    where: { id: docId },
    include: {
      repairEntry: {
        include: {
          product: {
            include: {
              shareLinks: shareToken
                ? { where: { token: shareToken }, take: 1 }
                : false,
            },
          },
        },
      },
    },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  let authorized = false;

  // Path 1: Valid, active public share link with showDocuments enabled
  if (shareToken && doc.repairEntry.product.shareLinks?.length) {
    const share = doc.repairEntry.product.shareLinks[0];
    const notExpired = !share.expiresAt || share.expiresAt.getTime() > Date.now();
    if (share.isActive && share.showDocuments && notExpired) {
      authorized = true;
    }
  }

  // Path 2: Authenticated owner of the product
  if (!authorized) {
    const user = await getCurrentUser();
    if (user && user.id === doc.repairEntry.product.ownerId) {
      authorized = true;
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (doc.storageProvider === "SUPABASE" && doc.storagePath) {
    try {
      const signedUrl = await createSignedDocumentUrl(doc.storagePath, 300);
      return NextResponse.redirect(signedUrl);
    } catch (error) {
      console.error("Signed URL error:", error);
      return NextResponse.json(
        { error: "Could not access stored document." },
        { status: 500 }
      );
    }
  }

  if (!doc.fileData) {
    return NextResponse.json({ error: "Document content missing." }, { status: 404 });
  }

  const safeName = doc.fileName.replace(/["\r\n]/g, "_");
  return new NextResponse(Buffer.from(doc.fileData), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
