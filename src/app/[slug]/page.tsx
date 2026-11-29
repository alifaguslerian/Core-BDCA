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
import { StatusBadge } from "@/components/ui/status-badge";

export const revalidate = 3600;
export const dynamicParams = true;

interface ProfilePageProps {
  params: Promise<{ slug: string }>;
}

async function getPublicMemberBySlug(rawSlug: string) {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug || isReservedSlug(slug) || !isDatabaseConfigured()) {
    return null;
  }

  try {
    const db = getDb();
    const member = await db.query.users.findFirst({
      where: and(eq(users.slug, slug), eq(users.role, "member")),
      with: {
        links: {
          where: eq(memberLinks.isVisible, true),
          orderBy: [asc(memberLinks.sortOrder), asc(memberLinks.createdAt)],
        },
      },
    });

    if (!member || member.status === "inactive") {
      return null;
    }

    return member;
  } catch (error) {
    console.error("[ProfilePage] Failed to query member:", error);
    return null;
  }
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
  const subtitle = `${member.position} — ${member.division} (Angkatan ${member.batch})`;
  const description =
    member.bio || `${name} · ${subtitle} di Bina Darma Cyber Army.`;
  const canonicalUrl = getMemberPublicUrl(member.slug);

  return {
    title: `${name} (${member.division})`,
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
      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4 pb-10 pt-6 sm:pt-10">
        {/* Top subtle navigation */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Direktori BDCA</span>
          </Link>
          <span className="font-mono text-[11px] text-ink-muted">
            core.bidarcyberarmy.org
          </span>
        </div>

        {/* Official BDCA Digital Lanyard ID Card */}
        <article className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_14px_36px_-18px_rgba(16,27,49,0.16)]">
          {/* Deep Navy Official Banner */}
          <div className="bg-inverse px-5 pb-12 pt-5 text-ink-inverse">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-mark.jpg"
                  alt="Logo BDCA"
                  width={30}
                  height={30}
                  className="h-7 w-7 rounded-full border border-white/20 bg-white object-contain p-0.5"
                />
                <div className="leading-tight">
                  <span className="block text-[11px] font-bold tracking-[0.14em] text-white">
                    BDCA CORE ID
                  </span>
                  <span className="block text-[10px] text-slate-300">
                    Bina Darma Cyber Army
                  </span>
                </div>
              </div>
              <StatusBadge status={member.status} />
            </div>
          </div>

          {/* Card Body with Overlapping Avatar */}
          <div className="px-5 pb-6 sm:px-6">
            <div className="-mt-11 flex flex-col items-center text-center">
              <div className="rounded-full bg-surface p-1 shadow-sm">
                <MemberAvatar
                  src={member.avatarUrl}
                  name={displayName}
                  size="lg"
                  priority
                />
              </div>

              <div className="mt-3.5 flex items-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-ink">
                  {displayName}
                </h1>
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-accent"
                  aria-label="Anggota Terverifikasi BDCA"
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

              {/* Official Organization Chips */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
                <span className="rounded-lg border border-line bg-canvas px-3 py-1 font-semibold text-ink">
                  {member.division}
                </span>
                <span className="rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] font-medium text-ink-secondary">
                  Angkatan {member.batch}
                </span>
                {member.memberCode ? (
                  <span className="rounded-lg border border-accent-border bg-accent-subtle px-2.5 py-1 font-mono text-[11px] font-semibold text-accent">
                    {member.memberCode}
                  </span>
                ) : null}
              </div>

              {member.bio ? (
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  {member.bio}
                </p>
              ) : null}
            </div>

            {/* Member Links List (min 52px comfortable mobile tap targets) */}
            {safeLinks.length > 0 ? (
              <nav
                aria-label={`Tautan ${displayName}`}
                className="mt-6 space-y-2.5 border-t border-line pt-5"
              >
                {safeLinks.map((link) => {
                  const isMailto = link.url.toLowerCase().startsWith("mailto:");
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target={isMailto ? undefined : "_blank"}
                      rel={isMailto ? undefined : "noopener noreferrer"}
                      className="group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-semibold text-ink transition-all hover:border-accent hover:bg-surface hover:shadow-[0_6px_18px_-10px_rgba(22,79,194,0.28)] active:scale-[0.99]"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-accent transition-colors group-hover:border-accent/40 group-hover:bg-accent-subtle">
                          <PlatformIcon
                            platform={link.platform}
                            className="h-4 w-4"
                          />
                        </span>
                        <span className="truncate">{link.title}</span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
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

        {/* Minimal Footer */}
        <footer className="mt-6 flex items-center justify-between px-1 text-xs text-ink-muted">
          <Link href="/" className="font-medium hover:text-ink">
            Direktori Anggota
          </Link>
          <a
            href="https://bidarcyberarmy.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono hover:text-ink"
          >
            bidarcyberarmy.org
          </a>
        </footer>
      </main>
    </div>
  );
}
