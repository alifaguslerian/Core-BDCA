import Link from "next/link";
import { and, asc, eq, inArray } from "drizzle-orm";
import { ArrowUpRight } from "lucide-react";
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

  return (
    <div className="bdca-backdrop flex min-h-dvh flex-col">
      <header className="bg-transparent">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo-mark.webp"
              alt="Logo BDCA"
              width={32}
              height={32}
              decoding="async"
              className="h-8 w-8 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <span className="text-sm font-bold tracking-tight text-ink">
              BDCA Core
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <a
              href="https://bidarcyberarmy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink sm:inline-flex"
            >
              <span>bidarcyberarmy.org</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-subtle"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        <DirectoryList
          members={members}
          divisions={divisions}
          batches={batches}
        />
      </main>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6 text-xs text-ink-muted sm:px-6">
        <span>Bina Darma Cyber Army</span>
        <Link href="/login" className="hover:text-ink">
          Portal Anggota
        </Link>
      </footer>
    </div>
  );
}
