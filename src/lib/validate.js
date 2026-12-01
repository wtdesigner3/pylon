import { z } from "zod";

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const loginSchema = z.object({
  email: z.string().email("Valid email is required").max(160),
  password: z.string().min(1, "Password is required").max(200),
});

export const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(160),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
  permissions: z.record(z.array(z.enum(["create", "read", "update", "delete"]))).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().max(160).optional(),
  password: z.string().min(8).max(200).optional(),
  isActive: z.boolean().optional(),
  isLocked: z.boolean().optional(),
  permissions: z.record(z.array(z.enum(["create", "read", "update", "delete"]))).optional(),
});

export const enquiryCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required")
    .max(25)
    .regex(/^[0-9+\-\s()]{7,25}$/, "Invalid phone number format"),
  email: z
    .string()
    .trim()
    .email("Valid email is required")
    .max(160)
    .optional()
    .or(z.literal("")),
  companyName: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  enquiryType: z
    .enum(["general", "product", "dealer", "project", "footer"])
    .optional()
    .default("general"),
  categoryName: z.string().trim().max(140).optional().default(""),
  collectionName: z.string().trim().max(140).optional().default(""),
  productName: z.string().trim().max(200).optional().default(""),
  productSku: z.string().trim().max(80).optional().default(""),
  productId: z.string().regex(objectIdRegex).nullable().optional(),
  quantity: z.string().trim().max(100).optional().default(""),
  message: z.string().trim().min(2, "Message is required").max(3000),
  sourcePage: z.string().trim().max(300).optional().default(""),
  turnstileToken: z.string().optional().default(""),
  websiteUrl: z.string().max(0, "Spam detected").optional().default(""), // honeypot
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["new", "replied", "closed"]).optional(),
  isRead: z.boolean().optional(),
  notes: z.string().max(2000).optional(),
});

export const redirectSchema = z.object({
  from: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/"), "Source path must start with /"),
  to: z.string().trim().min(1).max(300),
  type: z.union([z.literal(301), z.literal(302)]).optional().default(301),
  isActive: z.boolean().optional().default(true),
});

export const securitySettingsSchema = z.object({
  blockedIps: z.array(z.string().trim().max(60)).max(500).optional(),
  maxLoginAttempts: z.number().int().min(3).max(20).optional(),
  lockoutDurationMinutes: z.number().int().min(5).max(1440).optional(),
  rateLimitRequests: z.number().int().min(10).max(5000).optional(),
  rateLimitWindowMs: z.number().int().min(10000).max(3600000).optional(),
});

export const globalSettingsTextSchema = z.object({
  siteName: z.string().trim().min(1).max(120).optional(),
  tagline: z.string().trim().max(200).optional(),
  adminTitle: z.string().trim().min(1).max(80).optional(),
  footerDescription: z.string().trim().max(1000).optional(),
  primaryEmail: z.string().trim().email().max(160).optional().or(z.literal("")),
  secondaryEmail: z.string().trim().email().max(160).optional().or(z.literal("")),
  primaryPhone: z.string().trim().max(40).optional(),
  secondaryPhone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  address: z.string().trim().max(400).optional(),
  catalogueTitle: z.string().trim().max(160).optional(),
  showMrpGlobally: z.boolean().optional(),
  isMaintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().trim().max(600).optional(),
  emergencyShutdown: z.boolean().optional(),
  googleAnalyticsId: z
    .string()
    .trim()
    .regex(/^(|G-[A-Z0-9]+|UA-[0-9-]+)$/, "Invalid GA4 Measurement ID format")
    .optional(),
  googleTagManagerId: z
    .string()
    .trim()
    .regex(/^(|GTM-[A-Z0-9]+)$/, "Invalid GTM Container ID format")
    .optional(),
  googleSearchConsoleKey: z.string().trim().max(150).optional(),
  robotsTxt: z.string().max(4000).optional(),
});

export function parseKeywordsInput(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x?.value || x || "").trim()).filter(Boolean);
  }
  const str = String(raw).trim();
  if (!str) return [];
  try {
    const parsed = JSON.parse(str);
    if (Array.isArray(parsed)) {
      return parsed.map((x) => String(x?.value || x || "").trim()).filter(Boolean);
    }
  } catch {
    // comma-separated fallback
  }
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseJsonSafe(raw, fallback = {}) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function extractSeoFields(source) {
  const get = (k) => (source instanceof FormData ? source.get(k) : source?.[k]);
  return {
    metatag: String(get("metatag") || "").trim(),
    metaDescription: String(get("metaDescription") || "").trim(),
    metakeywords: parseKeywordsInput(get("metakeywords")),
    canonicalUrl: String(get("canonicalUrl") || "").trim(),
    ogTitle: String(get("ogTitle") || "").trim(),
    ogDescription: String(get("ogDescription") || "").trim(),
    twitterCard: ["summary", "summary_large_image"].includes(get("twitterCard"))
      ? get("twitterCard")
      : "summary_large_image",
    robots: String(get("robots") || "index, follow").trim(),
    schemaMarkup: parseJsonSafe(get("schema") || get("schemaMarkup"), {}),
  };
}
