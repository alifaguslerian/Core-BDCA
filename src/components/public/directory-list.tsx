"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { MemberStatus } from "@/lib/constants";
import { MemberAvatar } from "@/components/ui/member-avatar";
import { StatusBadge } from "@/components/ui/status-badge";

export interface PublicDirectoryMember {
  slug: string;
  fullName: string;
  displayName: string | null;
  memberCode: string | null;
  division: string;
  position: string;
  batch: string;
  status: Extract<MemberStatus, "active" | "alumni">;
  avatarUrl: string | null;
}

interface DirectoryListProps {
  members: PublicDirectoryMember[];
  divisions: string[];
  batches: string[];
}

export function DirectoryList({
  members,
  divisions,
  batches,
}: DirectoryListProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "alumni" | "all">(
    "active"
  );
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [batchFilter, setBatchFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (divisionFilter !== "all" && m.division !== divisionFilter) return false;
      if (batchFilter !== "all" && m.batch !== batchFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        (m.displayName?.toLowerCase().includes(q) ?? false) ||
        m.division.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        (m.memberCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [members, query, statusFilter, divisionFilter, batchFilter]);

  const hasAlumni = useMemo(
    () => members.some((m) => m.status === "alumni"),
    [members]
  );

  const isFiltered =
    query.trim().length > 0 ||
    divisionFilter !== "all" ||
    batchFilter !== "all" ||
    statusFilter !== "active";

  return (
    <section aria-label="Daftar anggota inti">
      {/* Division quick-filter pills inspired by oprec.bidarcyberarmy.org */}
      {divisions.length > 0 ? (
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDivisionFilter("all")}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
              divisionFilter === "all"
                ? "border-accent bg-inverse text-ink-inverse shadow-sm"
                : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
            }`}
          >
            Semua Divisi
          </button>
          {divisions.map((div) => {
            const active = divisionFilter === div;
            return (
              <button
                key={div}
                type="button"
                onClick={() => setDivisionFilter(active ? "all" : div)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "border-accent bg-inverse text-ink-inverse shadow-sm"
                    : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {div}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Search + Status + Batch controls */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama anggota, jabatan, atau kode BDCA..."
            aria-label="Cari anggota"
            className="h-10 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:bg-surface"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasAlumni ? (
            <div
              role="group"
              aria-label="Filter status anggota"
              className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
            >
              <button
                type="button"
                onClick={() => setStatusFilter("active")}
                className={`h-8 rounded-md px-3 text-xs font-semibold transition-colors ${
                  statusFilter === "active"
                    ? "bg-inverse text-ink-inverse"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("alumni")}
                className={`h-8 rounded-md px-3 text-xs font-semibold transition-colors ${
                  statusFilter === "alumni"
                    ? "bg-inverse text-ink-inverse"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Alumni
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`h-8 rounded-md px-3 text-xs font-semibold transition-colors ${
                  statusFilter === "all"
                    ? "bg-inverse text-ink-inverse"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Semua
              </button>
            </div>
          ) : null}

          <select
            aria-label="Filter berdasarkan angkatan"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-10 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
          >
            <option value="all">Semua Angkatan</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                Angkatan {b}
              </option>
            ))}
          </select>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("active");
                setDivisionFilter("all");
                setBatchFilter("all");
              }}
              className="h-10 rounded-lg px-2.5 text-xs font-semibold text-accent hover:bg-accent-subtle"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">
            {members.length === 0
              ? "Direktori anggota belum tersedia."
              : "Tidak ada anggota yang sesuai dengan filter ini."}
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            {members.length === 0
              ? "Anggota inti yang ditambahkan oleh admin akan otomatis tampil di sini."
              : "Ubah kata kunci pencarian, pilihan divisi, atau angkatan."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => {
            const name = member.displayName || member.fullName;
            return (
              <li key={member.slug}>
                <Link
                  href={`/${member.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_12px_28px_-14px_rgba(16,27,49,0.16)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <MemberAvatar
                          src={member.avatarUrl}
                          name={name}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold tracking-tight text-ink transition-colors group-hover:text-accent">
                            {name}
                          </h2>
                          <p className="mt-0.5 truncate text-xs font-medium text-ink-secondary">
                            {member.position}
                          </p>
                        </div>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-ink-muted transition-colors group-hover:border-accent/40 group-hover:bg-accent-subtle group-hover:text-accent">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex max-w-full items-center truncate rounded-md border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-secondary">
                        {member.division}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-line/80 pt-3 text-xs">
                    <span className="font-mono text-[11px] text-ink-muted">
                      Angkatan {member.batch}
                      {member.memberCode ? ` · ${member.memberCode}` : ""}
                    </span>
                    <StatusBadge status={member.status} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
