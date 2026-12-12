import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  buildPublicPassportUrl,
  generateQrPngBuffer,
  generateQrSvg,
  generateShareToken,
} from "@/lib/qr";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: productId } = await context.params;
  const product = await prisma.product.findFirst({
    where: { id: productId, ownerId: user.id },
    include: {
      shareLinks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  let shareLink = product.shareLinks[0];
  if (!shareLink) {
    shareLink = await prisma.shareLink.create({
      data: { productId: product.id, token: generateShareToken(), isActive: true },
    });
  }

  const url = new URL(req.url);
  const format = url.searchParams.get("format") || "svg";
  const download = url.searchParams.get("download") === "1";
  const passportUrl = buildPublicPassportUrl(shareLink.token, url.origin);
  const slug = `${product.brand}-${product.model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (format === "png") {
    const pngBuffer = await generateQrPngBuffer(passportUrl);
    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
        ...(download
          ? {
              "Content-Disposition": `attachment; filename="repair-passport-${slug || "qr"}.png"`,
            }
          : {}),
      },
    });
  }

  const svg = await generateQrSvg(passportUrl);
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
      ...(download
        ? {
            "Content-Disposition": `attachment; filename="repair-passport-${slug || "qr"}.svg"`,
          }
        : {}),
    },
  });
}
