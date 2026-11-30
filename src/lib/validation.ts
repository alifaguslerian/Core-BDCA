import { z } from "zod";
import {
  LINK_PLATFORMS,
  MEMBER_STATUSES,
  RESERVED_SLUGS,
  type LinkPlatform,
} from "./constants";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:", "tel:"]);
const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.trim().toLowerCase());
}

export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Normalizes user-friendly inputs for email, WhatsApp, and phone numbers
 * into safe standard URIs (mailto:, https://wa.me/..., tel:+...).
 */
export function normalizeLinkInput(
  platform: LinkPlatform,
  rawValue: string
): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return "";

  if (platform === "email") {
    const cleaned = trimmed.replace(/^mailto:/i, "").trim();
    if (SIMPLE_EMAIL_REGEX.test(cleaned)) {
      return `mailto:${cleaned}`;
    }
    return trimmed;
  }

  if (platform === "whatsapp") {
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const digits = trimmed.replace(/[^\d+]/g, "").replace(/^\+/, "");
    if (!digits) return trimmed;
    const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    if (/^\d{8,15}$/.test(normalized)) {
      return `https://wa.me/${normalized}`;
    }
    return trimmed;
  }

  if (platform === "phone") {
    const rawPhone = trimmed.replace(/^tel:/i, "").trim();
    const hasPlus = rawPhone.startsWith("+");
    const digits = rawPhone.replace(/[^\d]/g, "");
    if (!digits || digits.length < 7 || digits.length > 15) return trimmed;
    const normalized =
      !hasPlus && digits.startsWith("0")
        ? `+62${digits.slice(1)}`
        : `+${digits}`;
    return `tel:${normalized}`;
  }

  return trimmed;
}

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug minimal 2 karakter.")
  .max(40, "Slug maksimal 40 karakter.")
  .regex(
    SLUG_REGEX,
    "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."
  )
  .refine((val) => !isReservedSlug(val), {
    message: "Slug ini dicadangkan oleh sistem dan tidak dapat digunakan.",
  });

export const safeUrlSchema = z
  .string()
  .trim()
  .min(1, "URL / kontak wajib diisi.")
  .max(500, "URL terlalu panjang (maksimal 500 karakter).")
  .refine(isSafeUrl, {
    message:
      "Format tidak valid. Gunakan https://, alamat email (nama@domain.com), atau nomor telepon/WhatsApp (0812...).",
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export const createMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(128, "Password maksimal 128 karakter."),
  slug: slugSchema,
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  division: z
    .string()
    .trim()
    .min(2, "Divisi wajib diisi.")
    .max(60, "Divisi maksimal 60 karakter."),
  position: z
    .string()
    .trim()
    .min(2, "Jabatan wajib diisi.")
    .max(60, "Jabatan maksimal 60 karakter."),
  batch: z
    .string()
    .trim()
    .min(2, "Angkatan wajib diisi.")
    .max(20, "Angkatan maksimal 20 karakter."),
  status: z.enum(MEMBER_STATUSES).default("active"),
});

export const updateMemberByAdminSchema = z.object({
  id: z.string().uuid("ID anggota tidak valid."),
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  slug: slugSchema,
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  displayName: z
    .string()
    .trim()
    .max(60, "Display name maksimal 60 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  division: z
    .string()
    .trim()
    .min(2, "Divisi wajib diisi.")
    .max(60, "Divisi maksimal 60 karakter."),
  position: z
    .string()
    .trim()
    .min(2, "Jabatan wajib diisi.")
    .max(60, "Jabatan maksimal 60 karakter."),
  batch: z
    .string()
    .trim()
    .min(2, "Angkatan wajib diisi.")
    .max(20, "Angkatan maksimal 20 karakter."),
  status: z.enum(MEMBER_STATUSES),
  bio: z
    .string()
    .trim()
    .max(160, "Bio maksimal 160 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const resetPasswordSchema = z.object({
  id: z.string().uuid("ID anggota tidak valid."),
  newPassword: z
    .string()
    .min(8, "Password baru minimal 8 karakter.")
    .max(128, "Password baru maksimal 128 karakter."),
});

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .max(60, "Display name maksimal 60 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  bio: z
    .string()
    .trim()
    .max(160, "Bio maksimal 160 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const createLinkSchema = z
  .object({
    platform: z.enum(LINK_PLATFORMS),
    title: z
      .string()
      .trim()
      .min(1, "Judul tautan wajib diisi.")
      .max(60, "Judul tautan maksimal 60 karakter."),
    url: z.string().trim().min(1, "URL / kontak wajib diisi."),
    isVisible: z.boolean().optional().default(true),
  })
  .transform((data) => ({
    ...data,
    url: normalizeLinkInput(data.platform, data.url),
  }))
  .pipe(
    z.object({
      platform: z.enum(LINK_PLATFORMS),
      title: z.string(),
      url: safeUrlSchema,
      isVisible: z.boolean(),
    })
  );

export const updateLinkSchema = z
  .object({
    id: z.string().uuid("ID tautan tidak valid."),
    platform: z.enum(LINK_PLATFORMS),
    title: z
      .string()
      .trim()
      .min(1, "Judul tautan wajib diisi.")
      .max(60, "Judul tautan maksimal 60 karakter."),
    url: z.string().trim().min(1, "URL / kontak wajib diisi."),
    isVisible: z.boolean().optional(),
  })
  .transform((data) => ({
    ...data,
    url: normalizeLinkInput(data.platform, data.url),
  }))
  .pipe(
    z.object({
      id: z.string().uuid(),
      platform: z.enum(LINK_PLATFORMS),
      title: z.string(),
      url: safeUrlSchema,
      isVisible: z.boolean().optional(),
    })
  );
