export const RESERVED_SLUGS = new Set([
  "admin",
  "dashboard",
  "login",
  "logout",
  "api",
  "assets",
  "_next",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
  "static",
  "public",
  "auth",
  "register",
  "signup",
  "signin",
  "settings",
  "profile",
  "health",
]);

export const LINK_PLATFORMS = [
  "github",
  "instagram",
  "linkedin",
  "x",
  "portfolio",
  "website",
  "email",
  "custom",
] as const;

export type LinkPlatform = (typeof LINK_PLATFORMS)[number];

export const PLATFORM_LABELS: Record<LinkPlatform, string> = {
  github: "GitHub",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X (Twitter)",
  portfolio: "Portfolio",
  website: "Website",
  email: "Email",
  custom: "Custom Link",
};

export const MEMBER_STATUSES = ["active", "alumni", "inactive"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export const STATUS_LABELS: Record<MemberStatus, string> = {
  active: "Active",
  alumni: "Alumni",
  inactive: "Inactive",
};

export const USER_ROLES = ["admin", "member"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SUGGESTED_DIVISIONS = [
  "BPH (Badan Pengurus Harian)",
  "Education & Research (Cyber Security / CTF)",
  "Software Development",
  "Creative & Branding",
  "Public Relations & Partnership",
] as const;

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://core.bidarcyberarmy.org";
  return raw.replace(/\/+$/, "");
}

export function getMemberPublicUrl(slug: string): string {
  return `${getSiteUrl()}/${slug}`;
}
