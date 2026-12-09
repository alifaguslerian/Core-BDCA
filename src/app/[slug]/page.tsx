import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getMemberPublicUrl } from "@/lib/constants";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { isReservedSlug, isSafeUrl } from "@/lib/validation";
import { BdcaGlobeMark, BdcaGlobeWatermark } from "@/components/ui/bdca-mark";
import { MemberAvatar } from "@/components/ui/member-avatar";
import { PlatformIcon } from "@/components/ui/platform-icon";

export const revalidate = 3600;
export const dynamicParams = true;

interface ProfilePageProps {
  params: Promise<{ slug: string }>;
}

function getShortDivisionLabel(division: string): string {
  const normalized = division.trim().toLowerCase();
  if (normalized === "software development") return "Software Dev";
  if (normalized.startsWith("education & research")) return "Edu & Research";
  if (normalized === "creative & branding") return "Creative";
  if (normalized.startsWith("public relations")) return "Public Relations";
  return division.trim();
}

function getReadableUrlLabel(rawUrl: string): string {
  try {
    if (rawUrl.toLowerCase().startsWith("mailto:")) {
      return rawUrl.slice(7);
    }
    if (rawUrl.toLowerCase().startsWith("tel:")) {
      return rawUrl.slice(4);
    }
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, "");
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    if (!cleanPath || cleanPath === "/") return host;
    const combined = `${host}${cleanPath}`;
    return combined.length > 34 ? `${combined.slice(0, 34)}…` : combined;
  } catch {
    return rawUrl;
  }
}

async function getPublicMemberBySlug(rawSlug: string) {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug || isReservedSlug(slug) || !isDatabaseConfigured()) {
    return null;
  }

  const db = getDb();
  const member = await db.query.users.findFirst({
    where: and(eq(users.slug, slug), eq(users.role, "member")),
    columns: {
      id: true,
      slug: true,
      fullName: true,
      displayName: true,
      division: true,
      position: true,
      batch: true,
      status: true,
      bio: true,
      avatarUrl: true,
    },
    with: {
      links: {
        where: eq(memberLinks.isVisible, true),
        orderBy: [asc(memberLinks.sortOrder), asc(memberLinks.createdAt)],
        columns: {
          id: true,
          platform: true,
          title: true,
          url: true,
        },
      },
    },
  });

  if (!member || member.status === "inactive") {
    return null;
  }

  return member;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const db = getDb();
    const rows = await db.query.users.findMany({
      where: and(
        eq(users.role, "member"),
        inArray(users.status, ["active", "alumni"])
      ),
      columns: { slug: true },
    });
    return rows.map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = await getPublicMemberBySlug(slug);

  if (!member) {
    return {
      title: "Anggota Tidak Aktif",
      robots: { index: false, follow: false },
    };
  }

  const name = member.displayName || member.fullName;
  const subtitle = `${member.position} — ${member.division} (${member.batch})`;
  const description =
    member.bio || `${name} · ${subtitle} di Bina Darma Cyber Army.`;
  const canonicalUrl = getMemberPublicUrl(member.slug);

  return {
    title: `${name} — ${member.position}`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "profile",
      url: canonicalUrl,
      title: `${name} — BDCA Core`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — BDCA Core`,
      description,
    },
  };
}

export default async function MemberProfilePage({ params }: ProfilePageProps) {
  const { slug } = await params;
  const member = await getPublicMemberBySlug(slug);

  if (!member) {
    notFound();
  }

  const displayName = member.displayName || member.fullName;
  const showLegalName =
    Boolean(member.displayName) &&
    member.displayName!.trim().toLowerCase() !==
      member.fullName.trim().toLowerCase();

  const safeLinks = member.links.filter((link) => isSafeUrl(link.url));

  return (
    <div className="bdca-backdrop flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-4 py-8 sm:py-12">
        {/* Top Navigation */}
        <div className="mb-4 flex items-center justify-between px-0.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Direktori Anggota</span>
          </Link>
          <span className="font-mono text-[11px] text-ink-muted">
            /{member.slug}
          </span>
        </div>

        {/* Official BDCA Core Member Card */}
        <article className="overflow-hidden rounded-[26px] border border-slate-900/10 bg-surface shadow-[0_28px_60px_-18px_rgba(6,16,36,0.22),0_4px_14px_-2px_rgba(15,23,42,0.05)]">
          {/* Branded Midnight Sapphire Header (Opsi 2) */}
          <div
            className="relative overflow-hidden px-5 pb-16 pt-5 text-white"
            style={{
              background:
                "linear-gradient(135deg, #061024 0%, #0A2352 52%, #0A4D68 100%)",
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18)",
            }}
          >
            {/* Subtle Micro-Dot Matrix */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(148, 197, 255, 0.18) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
                maskImage: "linear-gradient(to left, rgba(0,0,0,0.9), transparent 78%)",
                WebkitMaskImage:
                  "linear-gradient(to left, rgba(0,0,0,0.9), transparent 78%)",
              }}
            />

            {/* Engraved Wireframe Globe Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-14 text-sky-300 opacity-[0.16]"
            >
              <BdcaGlobeWatermark className="h-[250px] w-[250px]" />
            </div>

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_8px_18px_rgba(0,0,0,0.35)]">
                  <img
                    src="/logo-mark.webp"
                    alt="Logo BDCA"
                    width={32}
                    height={32}
                    decoding="async"
                    className="h-full w-full rounded-[9px] object-contain"
                  />
                </div>
                <div className="leading-tight">
                  <span className="block text-[10px] font-extrabold tracking-[0.1em] text-slate-50 sm:text-[11px] sm:tracking-[0.14em]">
                    BINA DARMA CYBER ARMY
                  </span>
                  <span className="mt-0.5 block text-[10px] font-medium text-blue-300 sm:text-[10.5px]">
                    {member.status === "alumni"
                      ? "Alumni Core Member"
                      : "Official Core Member"}
                  </span>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-blue-300/30 bg-[#061024]/55 px-2.5 py-1 text-[11px] font-semibold text-slate-100 backdrop-blur-md">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]"
                />
                {getShortDivisionLabel(member.division)}
              </span>
            </div>
          </div>

          {/* 3px BDCA Fiber-Optic Accent Hairline (Opsi 1) */}
          <div
            aria-hidden="true"
            className="h-[3px] w-full"
            style={{
              background:
                "linear-gradient(90deg, #0A2352 0%, #1D4ED8 38%, #0EA5A4 68%, #22C55E 86%, #F97316 100%)",
            }}
          />

          {/* Card Content */}
          <div className="relative px-5 pb-6 sm:px-6">
            {/* Subtle Embossed Globe Watermark in Body (clipped inside its own layer so avatar never clips) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden select-none"
            >
              <div className="absolute -bottom-20 -right-16 text-slate-900 opacity-[0.04]">
                <BdcaGlobeWatermark className="h-[250px] w-[250px]" />
              </div>
            </div>

            {/* Overlapping Avatar + Identity */}
            <div className="relative z-10 -mt-14 flex flex-col items-center text-center">
              <div
                className="rounded-full p-1 shadow-[0_0_0_1px_rgba(15,23,42,0.06),0_14px_28px_-6px_rgba(6,16,36,0.28)]"
                style={{
                  background:
                    "linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 100%)",
                }}
              >
                <MemberAvatar
                  src={member.avatarUrl}
                  name={displayName}
                  size="lg"
                  priority
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <h1 className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
                  {displayName}
                </h1>
                <span
                  aria-label={
                    member.status === "alumni"
                      ? "Alumni BDCA Core"
                      : "Anggota Resmi BDCA Core"
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-[6px] px-[7px] py-[3.5px] text-[9.5px] font-extrabold leading-none tracking-[0.12em] text-slate-50 shadow-[0_2px_6px_rgba(10,35,82,0.2)]"
                  style={{
                    background:
                      "linear-gradient(135deg, #061024 0%, #0E3B82 100%)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-[4.5px] w-[4.5px] rounded-full bg-sky-400"
                  />
                  {member.status === "alumni" ? "ALUMNI" : "CORE"}
                </span>
              </div>

              {showLegalName ? (
                <p className="mt-0.5 text-xs text-ink-muted">
                  {member.fullName}
                </p>
              ) : null}

              <p className="mt-1 text-sm font-semibold text-[#0E4DA4]">
                {member.position}
              </p>

              {member.bio ? (
                <p className="mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-ink-secondary">
                  {member.bio}
                </p>
              ) : null}
            </div>

            {/* Connected Channels Header (Opsi 4) */}
            <div className="relative z-10 mt-6 flex items-center justify-between border-b border-line/80 pb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Connected Channels
              </span>
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              </span>
            </div>

            {/* Links List */}
            {safeLinks.length > 0 ? (
              <nav
                aria-label={`Tautan ${displayName}`}
                className="relative z-10 mt-3 space-y-2.5"
              >
                {safeLinks.map((link) => {
                  const lowerUrl = link.url.toLowerCase();
                  const isDirectScheme =
                    lowerUrl.startsWith("mailto:") ||
                    lowerUrl.startsWith("tel:");
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target={isDirectScheme ? undefined : "_blank"}
                      rel={isDirectScheme ? undefined : "noopener noreferrer"}
                      className="group flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[14px] border border-line bg-surface/95 px-3.5 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.025)] transition-all hover:border-[#0E4DA4] hover:bg-surface hover:shadow-[0_8px_20px_-12px_rgba(14,77,164,0.32)] active:scale-[0.99]"
                    >
                      <span className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-accent-border/70 bg-accent-subtle text-[#0E4DA4] transition-colors group-hover:bg-[#0E4DA4] group-hover:text-white">
                          <PlatformIcon
                            platform={link.platform}
                            url={link.url}
                            className="h-[18px] w-[18px]"
                          />
                        </span>
                        <span className="min-w-0 text-left">
                          <span className="block truncate text-sm font-bold text-ink">
                            {link.title}
                          </span>
                          <span className="block truncate font-mono text-[11.5px] text-ink-muted">
                            {getReadableUrlLabel(link.url)}
                          </span>
                        </span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-all group-hover:bg-accent-subtle group-hover:text-[#0E4DA4]">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </a>
                  );
                })}
              </nav>
            ) : (
              <p className="relative z-10 mt-4 text-center text-xs text-ink-muted">
                Belum ada tautan publik yang ditampilkan.
              </p>
            )}
          </div>

          {/* Official BDCA Credential Footer Strip with Secondary Mark (Opsi 1) */}
          <footer className="flex items-center justify-between border-t border-slate-200/75 bg-[#F8FAFD] px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-2 text-[#0D3580]">
              <BdcaGlobeMark className="h-[19px] w-[19px] shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-700">
                BDCA Core Credential
              </span>
            </div>
            <a
              href="https://bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10.5px] font-semibold tracking-[0.02em] text-slate-600 transition-colors hover:text-[#0E4DA4]"
            >
              bidarcyberarmy.org
            </a>
          </footer>
        </article>
      </main>
    </div>
  );
}
