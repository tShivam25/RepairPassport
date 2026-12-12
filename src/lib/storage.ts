import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";
import type { StorageProvider } from "@prisma/client";

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getBucketName(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || "repair-documents";
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export interface StoredFileResult {
  storageProvider: StorageProvider;
  storagePath: string | null;
  fileData: Uint8Array<ArrayBuffer> | null;
}

/**
 * Uploads a document to Supabase Storage (private bucket) when configured.
 * Otherwise, stores the bytes safely in online PostgreSQL (bytea) so the app
 * works online with zero extra services beyond DATABASE_URL.
 */
export async function uploadRepairDocument(params: {
  repairEntryId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<StoredFileResult> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const safeName = sanitizeFileName(params.fileName);
    const uniqueKey = `${params.repairEntryId}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage
      .from(getBucketName())
      .upload(uniqueKey, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    return {
      storageProvider: "SUPABASE",
      storagePath: uniqueKey,
      fileData: null,
    };
  }

  return {
    storageProvider: "DATABASE",
    storagePath: null,
    fileData: new Uint8Array(
      params.buffer.buffer.slice(
        params.buffer.byteOffset,
        params.buffer.byteOffset + params.buffer.byteLength
      ) as ArrayBuffer
    ),
  };
}

export async function createSignedDocumentUrl(
  storagePath: string,
  expiresInSeconds = 300
): Promise<string> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    throw new Error("Supabase Storage is not configured.");
  }

  const { data, error } = await supabase.storage
    .from(getBucketName())
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || "Could not create signed download URL.");
  }

  return data.signedUrl;
}

export async function deleteSupabaseDocument(storagePath: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  await supabase.storage.from(getBucketName()).remove([storagePath]);
}
