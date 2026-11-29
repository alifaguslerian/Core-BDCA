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
    <section aria-label="Direktori anggota inti">
      {/* Compact Title + Search Row — Members immediately visible above the fold */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Anggota Inti
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Direktori profil terverifikasi Bina Darma Cyber Army.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, divisi, jabatan..."
            aria-label="Cari anggota"
            className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent"
          />
        </div>
      </div>

      {/* Minimal inline filters */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDivisionFilter("all")}
            className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
              divisionFilter === "all"
                ? "bg-inverse text-ink-inverse"
                : "border border-line bg-surface text-ink-secondary hover:text-ink"
            }`}
          >
            Semua
          </button>
          {divisions.map((div) => {
            const active = divisionFilter === div;
            return (
              <button
                key={div}
                type="button"
                onClick={() => setDivisionFilter(active ? "all" : div)}
                className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-inverse text-ink-inverse"
                    : "border border-line bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {div}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasAlumni ? (
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "active" | "alumni" | "all")
              }
              className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink"
            >
              <option value="active">Aktif</option>
              <option value="alumni">Alumni</option>
              <option value="all">Semua Status</option>
            </select>
          ) : null}

          {batches.length > 0 ? (
            <select
              aria-label="Filter angkatan"
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink"
            >
              <option value="all">Semua Angkatan</option>
              {batches.map((b) => (
                <option key={b} value={b}>
                  Angkatan {b}
                </option>
              ))}
            </select>
          ) : null}

          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("active");
                setDivisionFilter("all");
                setBatchFilter("all");
              }}
              className="text-xs font-semibold text-accent hover:underline"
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
              ? "Belum ada anggota terdaftar."
              : "Tidak ada anggota yang cocok."}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {members.length === 0
              ? "Anggota yang ditambahkan admin akan tampil di sini."
              : "Coba ubah kata kunci atau filter."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => {
            const name = member.displayName || member.fullName;
            return (
              <li key={member.slug}>
                <Link
                  href={`/${member.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-all hover:border-accent/50 hover:shadow-[0_10px_24px_-14px_rgba(16,27,49,0.14)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <MemberAvatar
                        src={member.avatarUrl}
                        name={name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-ink transition-colors group-hover:text-accent">
                          {name}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-ink-secondary">
                          {member.position}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs">
                    <span className="truncate text-ink-muted">
                      {member.division} · {member.batch}
                    </span>
                    {member.status === "alumni" ? (
                      <StatusBadge status="alumni" />
                    ) : null}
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
