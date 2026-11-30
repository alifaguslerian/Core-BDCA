import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { getMemberPublicUrl } from "@/lib/constants";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { isReservedSlug, isSafeUrl } from "@/lib/validation";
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
      ...(member.avatarUrl
        ? {
            images: [
              {
                url: member.avatarUrl,
                width: 400,
                height: 400,
                alt: name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary",
      title: `${name} — BDCA Core`,
      description,
      ...(member.avatarUrl ? { images: [member.avatarUrl] } : {}),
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
        <article className="overflow-hidden rounded-[22px] border border-line bg-surface shadow-[0_18px_44px_-22px_rgba(16,27,49,0.2)]">
          {/* Branded BDCA Header Band */}
          <div
            className="relative px-5 pb-14 pt-5 text-white"
            style={{
              background:
                "linear-gradient(132deg, #0c1d3e 0%, #13397a 58%, #07648a 100%)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-mark.webp"
                  alt="Logo BDCA"
                  width={32}
                  height={32}
                  decoding="async"
                  className="h-8 w-8 rounded-full border border-white/25 bg-white object-contain p-0.5 shadow-sm"
                />
                <div className="leading-tight">
                  <span className="block text-[11px] font-bold tracking-[0.14em] text-white">
                    BINA DARMA CYBER ARMY
                  </span>
                  <span className="block text-[10px] font-medium text-sky-200/90">
                    {member.status === "alumni"
                      ? "Alumni Core Member"
                      : "Official Core Member"}
                  </span>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                {getShortDivisionLabel(member.division)}
              </span>
            </div>
          </div>

          {/* Card Content */}
          <div className="px-5 pb-6 sm:px-6">
            {/* Overlapping Avatar */}
            <div className="relative z-10 -mt-12 flex flex-col items-center text-center">
              <div className="rounded-full bg-surface p-1 shadow-[0_6px_18px_-6px_rgba(16,27,49,0.22)]">
                <MemberAvatar
                  src={member.avatarUrl}
                  name={displayName}
                  size="lg"
                  priority
                />
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-ink">
                  {displayName}
                </h1>
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-accent"
                  aria-label="Terverifikasi BDCA"
                />
              </div>

              {showLegalName ? (
                <p className="mt-0.5 text-xs text-ink-muted">
                  {member.fullName}
                </p>
              ) : null}

              <p className="mt-1 text-sm font-semibold text-accent">
                {member.position}
              </p>

              {member.bio ? (
                <p className="mt-3.5 max-w-[34ch] text-sm leading-relaxed text-ink-secondary">
                  {member.bio}
                </p>
              ) : null}
            </div>

            {/* Links List */}
            {safeLinks.length > 0 ? (
              <nav
                aria-label={`Tautan ${displayName}`}
                className="mt-6 space-y-2.5 border-t border-line pt-5"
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
                      className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas/70 px-3.5 py-2.5 transition-all hover:border-accent hover:bg-surface hover:shadow-[0_8px_20px_-12px_rgba(22,79,194,0.32)] active:scale-[0.99]"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-border/70 bg-accent-subtle text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                          <PlatformIcon
                            platform={link.platform}
                            className="h-4 w-4"
                          />
                        </span>
                        <span className="min-w-0 text-left">
                          <span className="block truncate text-sm font-bold text-ink">
                            {link.title}
                          </span>
                          <span className="block truncate font-mono text-[11px] text-ink-muted">
                            {getReadableUrlLabel(link.url)}
                          </span>
                        </span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-all group-hover:bg-accent-subtle group-hover:text-accent">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </a>
                  );
                })}
              </nav>
            ) : (
              <p className="mt-6 border-t border-line pt-5 text-center text-xs text-ink-muted">
                Belum ada tautan publik yang ditampilkan.
              </p>
            )}
          </div>
        </article>

        {/* Brand Footer */}
        <footer className="mt-5 flex items-center justify-between px-1 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <img
              src="/logo-mark.webp"
              alt="Logo BDCA"
              width={20}
              height={20}
              decoding="async"
              loading="lazy"
              className="h-5 w-5 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <span className="font-medium text-ink-secondary">BDCA Core</span>
          </div>
          <a
            href="https://bidarcyberarmy.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono hover:text-accent"
          >
            bidarcyberarmy.org
          </a>
        </footer>
      </main>
    </div>
  );
}
