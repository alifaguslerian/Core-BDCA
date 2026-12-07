"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
} from "lucide-react";
import { deleteMemberAction } from "@/actions/admin";
import { logoutAction } from "@/actions/auth";
import {
  MEMBER_STATUSES,
  STATUS_LABELS,
  type MemberStatus,
} from "@/lib/constants";
import { MemberAvatar } from "@/components/ui/member-avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { MemberModal, type AdminMemberDTO } from "./member-modal";
import { QrModal } from "./qr-modal";
import { ResetPasswordModal } from "./reset-password-modal";

interface AdminWorkspaceProps {
  members: AdminMemberDTO[];
  siteUrl: string;
  adminEmail: string;
}

export function AdminWorkspace({
  members,
  siteUrl,
  adminEmail,
}: AdminWorkspaceProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | MemberStatus>("all");
  const [divisionFilter, setDivisionFilter] = useState<string>("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [bulkQrOpen, setBulkQrOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [qrMember, setQrMember] = useState<AdminMemberDTO | null>(null);
  const [resetMember, setResetMember] = useState<AdminMemberDTO | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const editingMember = useMemo(
    () => members.find((m) => m.id === editingMemberId),
    [members, editingMemberId]
  );

  const divisions = useMemo(() => {
    const set = new Set<string>();
    for (const m of members) {
      if (m.division) set.add(m.division);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [members]);

  const filteredMembers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (divisionFilter !== "all" && m.division !== divisionFilter) return false;
      if (!normalized) return true;
      return (
        m.fullName.toLowerCase().includes(normalized) ||
        m.slug.toLowerCase().includes(normalized) ||
        m.email.toLowerCase().includes(normalized) ||
        m.division.toLowerCase().includes(normalized) ||
        m.position.toLowerCase().includes(normalized)
      );
    });
  }, [members, query, statusFilter, divisionFilter]);

  function showSuccess(text: string) {
    setFeedback({ type: "success", text });
    router.refresh();
  }

  function handleBulkQrDownload(format: "svg" | "png") {
    setBulkQrOpen(false);
    window.location.assign(`/api/qr/bulk?format=${format}`);
  }

  function handleDelete(member: AdminMemberDTO) {
    const confirmed = window.confirm(
      `Hapus permanen anggota "${member.fullName}" (/${member.slug}) beserta seluruh tautannya?`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteMemberAction(member.id);
      if (!result.ok) {
        setFeedback({
          type: "error",
          text: result.error ?? "Gagal menghapus anggota.",
        });
        return;
      }
      showSuccess(result.message ?? "Anggota berhasil dihapus.");
    });
  }

  return (
    <div className="bdca-backdrop min-h-dvh">
      <header className="bg-transparent">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-mark.webp"
              alt="Logo BDCA"
              width={32}
              height={32}
              decoding="async"
              className="h-8 w-8 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-ink">
                BDCA Admin
              </span>
              <span className="hidden text-xs text-ink-muted sm:inline">
                · {adminEmail}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle"
            >
              <span>Direktori</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-12 pt-3 sm:px-6">
        {/* Clean single header + primary action */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Anggota Core
            </h1>
            <span className="font-mono text-xs text-ink-muted">
              ({members.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {members.length > 0 ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBulkQrOpen((prev) => !prev)}
                  aria-expanded={bulkQrOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-subtle sm:text-sm"
                >
                  <Download className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Semua QR (.zip)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-ink-muted transition-transform ${
                      bulkQrOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {bulkQrOpen ? (
                  <>
                    <button
                      type="button"
                      aria-label="Tutup menu unduh QR"
                      onClick={() => setBulkQrOpen(false)}
                      className="fixed inset-0 z-20 cursor-default"
                    />
                    <div
                      role="menu"
                      className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.22)]"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleBulkQrDownload("svg")}
                        className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-subtle"
                      >
                        <span className="text-xs font-bold text-ink">
                          Unduh ZIP — SVG (Vektor)
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          Tajam untuk cetak lanyard / percetakan
                        </span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleBulkQrDownload("png")}
                        className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-subtle"
                      >
                        <span className="text-xs font-bold text-ink">
                          Unduh ZIP — PNG (1024px)
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          Gambar resolusi tinggi siap pakai
                        </span>
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="bdca-btn-primary inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-bold sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Anggota</span>
            </button>
          </div>
        </div>

        {feedback ? (
          <div
            role="status"
            className={`mb-4 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
              feedback.type === "success"
                ? "border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
                : "border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] text-[var(--status-inactive-text)]"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold underline"
            >
              Tutup
            </button>
          </div>
        ) : null}

        {/* Single Unified Table Card with built-in compact filter bar */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex flex-col gap-2.5 border-b border-line p-3.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama, slug, email, atau jabatan..."
                aria-label="Cari anggota"
                className="h-9 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filter divisi"
                value={divisionFilter}
                onChange={(e) => setDivisionFilter(e.target.value)}
                className="h-9 rounded-lg border border-line bg-canvas px-2.5 text-xs font-medium text-ink"
              >
                <option value="all">Semua Divisi</option>
                {divisions.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | MemberStatus)
                }
                className="h-9 rounded-lg border border-line bg-canvas px-2.5 text-xs font-medium text-ink"
              >
                <option value="all">Semua Status</option>
                {MEMBER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-ink">
                {members.length === 0
                  ? "Belum ada anggota terdaftar."
                  : "Tidak ada anggota yang cocok."}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {members.length === 0
                  ? 'Klik "Tambah Anggota" untuk membuat akun dan QR pertama.'
                  : "Ubah kata kunci atau filter di atas."}
              </p>
            </div>
          ) : (
            <>
              {/* Mobile stacked cards (no horizontal scroll on phones) */}
              <ul className="divide-y divide-line md:hidden">
                {filteredMembers.map((member) => (
                  <li key={member.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <MemberAvatar
                          src={member.avatarUrl}
                          name={member.fullName}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {member.fullName}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={member.status} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-ink-secondary">
                        <span className="font-medium text-ink">
                          {member.division}
                        </span>{" "}
                        · {member.position} ({member.batch})
                      </div>
                      <Link
                        href={`/${member.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-mono text-accent hover:underline"
                      >
                        <span>/{member.slug}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setQrMember(member)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-accent-border bg-accent-subtle text-xs font-semibold text-accent"
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(member.id)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-surface text-xs font-medium text-ink-secondary"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetMember(member)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-surface text-xs font-medium text-ink-secondary"
                      >
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(member)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-surface text-xs font-medium text-[var(--danger)] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-4 py-3">Anggota</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Divisi &amp; Jabatan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="transition-colors hover:bg-canvas/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <MemberAvatar
                            src={member.avatarUrl}
                            name={member.fullName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {member.fullName}
                            </p>
                            <p className="truncate text-xs text-ink-muted">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <Link
                          href={`/${member.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                        >
                          <span>/{member.slug}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">
                          {member.division}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {member.position} · {member.batch}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <StatusBadge status={member.status} />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setQrMember(member)}
                            title="Preview & Download QR Code"
                            aria-label={`QR Code ${member.fullName}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-accent-border bg-accent-subtle px-2.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                          >
                            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>QR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMemberId(member.id)}
                            title="Edit & moderasi tautan"
                            aria-label={`Edit ${member.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary transition-colors hover:bg-canvas hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetMember(member)}
                            title="Reset password"
                            aria-label={`Reset password ${member.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary transition-colors hover:bg-canvas hover:text-ink"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(member)}
                            title="Hapus anggota"
                            aria-label={`Hapus ${member.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[var(--danger)] disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </div>
      </main>

      {createOpen ? (
        <MemberModal
          mode="create"
          onClose={() => setCreateOpen(false)}
          onSuccess={showSuccess}
        />
      ) : null}

      {editingMember ? (
        <MemberModal
          mode="edit"
          member={editingMember}
          onClose={() => setEditingMemberId(null)}
          onSuccess={showSuccess}
        />
      ) : null}

      {qrMember ? (
        <QrModal
          memberName={qrMember.fullName}
          slug={qrMember.slug}
          publicUrl={`${siteUrl}/${qrMember.slug}`}
          onClose={() => setQrMember(null)}
        />
      ) : null}

      {resetMember ? (
        <ResetPasswordModal
          memberId={resetMember.id}
          memberName={resetMember.fullName}
          memberEmail={resetMember.email}
          onClose={() => setResetMember(null)}
          onSuccess={showSuccess}
        />
      ) : null}
    </div>
  );
}
