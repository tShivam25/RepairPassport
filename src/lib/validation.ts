import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  "PHONE",
  "LAPTOP",
  "TABLET",
  "REFRIGERATOR",
  "AIR_CONDITIONER",
  "WASHING_MACHINE",
  "TELEVISION",
  "OTHER",
] as const;

export const REPAIR_STATUSES = [
  "OWNER_REPORTED",
  "DOCUMENT_SUPPORTED",
  "REPAIRER_CONFIRMED",
] as const;

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  role: z.enum(["OWNER", "REPAIRER"]).optional().default("OWNER"),
  businessName: z.string().trim().max(120).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const createProductSchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES),
  brand: z.string().trim().min(1, "Brand is required.").max(80),
  model: z.string().trim().min(1, "Model is required.").max(120),
  nickname: z.string().trim().max(80).optional().nullable(),
  serialNumber: z.string().trim().max(100).optional().nullable(),
  purchaseDate: z
    .string()
    .optional()
    .nullable()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Invalid purchase date."
    ),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const updateProductSchema = createProductSchema.partial();

export const createRepairSchema = z.object({
  repairDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Enter a valid repair date."),
  problem: z.string().trim().min(3, "Describe the problem.").max(300),
  workPerformed: z.string().trim().min(3, "Describe the work performed.").max(2000),
  partsReplaced: z.string().trim().max(500).optional().nullable(),
  technicianOrShop: z.string().trim().max(160).optional().nullable(),
  cost: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((val) => {
      if (val === undefined || val === null || val === "") return null;
      const num = typeof val === "number" ? val : Number(val);
      return Number.isFinite(num) && num >= 0 ? num : NaN;
    })
    .refine((val) => val === null || !Number.isNaN(val), "Cost must be a positive number."),
  currency: z.string().trim().min(3).max(3).optional().default("USD"),
  confirmAsRepairer: z.boolean().optional().default(false),
});

export const updateRepairSchema = createRepairSchema.partial();

export const updateShareSchema = z.object({
  isActive: z.boolean().optional(),
  showCost: z.boolean().optional(),
  showShopName: z.boolean().optional(),
  showDocuments: z.boolean().optional(),
  showSerialNumber: z.boolean().optional(),
  showNotes: z.boolean().optional(),
  expiresAt: z
    .string()
    .optional()
    .nullable()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Invalid expiration date."
    ),
});

export const ALLOWED_DOC_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export const MAX_DOC_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
