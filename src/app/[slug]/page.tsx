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
      <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-4 pb-10 pt-6 sm:pt-10">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Direktori</span>
          </Link>
          <StatusBadge status={member.status} />
        </div>

        <article className="rounded-2xl border border-line bg-surface p-6 shadow-[0_12px_32px_-18px_rgba(16,27,49,0.12)]">
          <div className="flex flex-col items-center text-center">
            <MemberAvatar
              src={member.avatarUrl}
              name={displayName}
              size="lg"
              priority
            />

            <div className="mt-4 flex items-center gap-1.5">
              <h1 className="text-xl font-bold tracking-tight text-ink">
                {displayName}
              </h1>
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-accent"
                aria-label="Anggota Terverifikasi BDCA"
              />
            </div>

            {showLegalName ? (
              <p className="mt-0.5 text-xs text-ink-muted">{member.fullName}</p>
            ) : null}

            <p className="mt-1 text-sm font-medium text-accent">
              {member.position}
            </p>

            <p className="mt-2 text-xs text-ink-secondary">
              {member.division} · Angkatan {member.batch}
              {member.memberCode ? (
                <span className="ml-1.5 font-mono text-ink-muted">
                  ({member.memberCode})
                </span>
              ) : null}
            </p>

            {member.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {member.bio}
              </p>
            ) : null}
          </div>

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
                    className="group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-semibold text-ink transition-all hover:border-accent hover:bg-surface active:scale-[0.99]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <PlatformIcon
                        platform={link.platform}
                        className="h-4 w-4 shrink-0 text-accent"
                      />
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
        </article>

        <footer className="mt-6 flex items-center justify-between px-1 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <img
              src="/logo-mark.jpg"
              alt="Logo BDCA"
              width={20}
              height={20}
              className="h-5 w-5 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <span>BDCA Core</span>
          </div>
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
