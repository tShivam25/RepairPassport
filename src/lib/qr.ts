import crypto from "crypto";
import QRCode from "qrcode";

/**
 * Generates a high-entropy, URL-safe, unguessable share token (~192 bits).
 */
export function generateShareToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function getAppBaseUrl(requestOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  if (requestOrigin) return requestOrigin.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function buildPublicPassportUrl(token: string, requestOrigin?: string): string {
  return `${getAppBaseUrl(requestOrigin)}/p/${encodeURIComponent(token)}`;
}

export async function generateQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    width: 320,
    color: {
      dark: "#0f2233",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}

export async function generateQrPngBuffer(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: "png",
    margin: 2,
    width: 512,
    color: {
      dark: "#0f2233",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}
