import Link from "next/link";
import { and, asc, eq, inArray } from "drizzle-orm";
import { ArrowUpRight, MapPin, ShieldCheck, Users } from "lucide-react";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  DirectoryList,
  type PublicDirectoryMember,
} from "@/components/public/directory-list";

export const revalidate = 3600;

async function getPublicMembers(): Promise<PublicDirectoryMember[]> {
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
      orderBy: [asc(users.division), asc(users.fullName)],
      columns: {
        slug: true,
        fullName: true,
        displayName: true,
        memberCode: true,
        division: true,
        position: true,
        batch: true,
        status: true,
        avatarUrl: true,
      },
    });

    return rows.filter(
      (row): row is PublicDirectoryMember =>
        row.status === "active" || row.status === "alumni"
    );
  } catch (error) {
    console.error("[DirectoryPage] Failed to load members:", error);
    return [];
  }
}

export default async function HomePage() {
  const members = await getPublicMembers();

  const divisions = Array.from(new Set(members.map((m) => m.division))).sort(
    (a, b) => a.localeCompare(b)
  );
  const batches = Array.from(new Set(members.map((m) => m.batch))).sort(
    (a, b) => b.localeCompare(a)
  );

  const activeCount = members.filter((m) => m.status === "active").length;

  return (
    <div className="bdca-backdrop flex min-h-dvh flex-col">
      {/* Header matching oprec.bidarcyberarmy.org */}
      <header className="bg-transparent">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo-mark.jpg"
              alt="Logo BDCA"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-ink">
                BDCA
              </span>
              <span className="block text-[11px] font-medium text-ink-muted">
                Core Member Hub
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-6 text-sm font-medium text-ink-secondary md:flex"
          >
            <a href="#direktori" className="transition-colors hover:text-ink">
              Direktori
            </a>
            <a
              href="https://oprec.bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-ink"
            >
              <span>Open Recruitment</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </a>
            <a
              href="https://bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ink-muted transition-colors hover:text-ink"
            >
              <span>bidarcyberarmy.org</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>

          <Link
            href="/login"
            className="bdca-btn-primary inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-xs font-bold sm:text-sm"
          >
            Login Anggota
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-14">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Direktori Resmi Anggota Inti
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
              Core Member{" "}
              <span className="bdca-brand-text">Bina Darma Cyber Army</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Identitas digital resmi anggota inti komunitas keamanan siber dan
              pengembangan teknologi Universitas Bina Darma. Setiap profil
              terhubung langsung dengan QR Code pada lanyard fisik anggota.
            </p>
          </div>
        </section>

        {/* Clean Metadata Strip matching oprec.bidarcyberarmy.org */}
        <div className="border-y border-line bg-surface/75">
          <div className="mx-auto grid max-w-6xl gap-3 px-4 py-3.5 text-xs text-ink-secondary sm:grid-cols-3 sm:px-6 sm:text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-ink">
                  {activeCount} Anggota Aktif
                </strong>{" "}
                terverifikasi
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Universitas Bina Darma, Palembang</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-ink">
                  {divisions.length || 4} Divisi
                </strong>{" "}
                — Terhubung QR Lanyard
              </span>
            </div>
          </div>
        </div>

        {/* Directory Listing */}
        <div
          id="direktori"
          className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10"
        >
          <DirectoryList
            members={members}
            divisions={divisions}
            batches={batches}
          />
        </div>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-ink-muted sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-mark.jpg"
              alt="Logo BDCA"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <span className="font-medium text-ink-secondary">
              Bina Darma Cyber Army — Core Member Hub
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href="https://bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-ink"
            >
              bidarcyberarmy.org
            </a>
            <a
              href="https://oprec.bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-ink"
            >
              oprec.bidarcyberarmy.org
            </a>
            <Link href="/login" className="font-medium text-ink hover:text-accent">
              Portal Anggota
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
