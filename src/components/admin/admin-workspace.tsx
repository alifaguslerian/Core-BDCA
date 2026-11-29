"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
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

  const counts = useMemo(() => {
    let active = 0;
    let alumni = 0;
    let inactive = 0;
    let totalLinks = 0;
    for (const m of members) {
      if (m.status === "active") active++;
      else if (m.status === "alumni") alumni++;
      else inactive++;
      totalLinks += m.links.length;
    }
    return { total: members.length, active, alumni, inactive, totalLinks };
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
        m.position.toLowerCase().includes(normalized) ||
        (m.memberCode?.toLowerCase().includes(normalized) ?? false)
      );
    });
  }, [members, query, statusFilter, divisionFilter]);

  function showSuccess(text: string) {
    setFeedback({ type: "success", text });
    router.refresh();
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
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo-mark.jpg"
              alt="Logo BDCA"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-ink">
                  BDCA Core
                </span>
                <span className="rounded-md bg-inverse px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Admin Panel
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-ink-muted">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-canvas"
            >
              <span>Direktori Publik</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-canvas hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Page Heading */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Kontrol Organisasi &amp; Lanyard QR
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Manajemen Anggota Inti
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Kelola akun login, identitas resmi BDCA, moderasi tautan, dan
              cetak QR Code lanyard untuk setiap anggota.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="bdca-btn-primary inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] px-5 text-sm font-bold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Anggota</span>
          </button>
        </div>

        {/* Clean 3-column architectural summary strip matching oprec.bidarcyberarmy.org */}
        <div className="mb-6 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4 sm:p-5">
            <p className="font-mono text-[11px] font-semibold text-accent">01</p>
            <p className="mt-1 text-xs font-semibold text-ink-muted">
              Total Anggota Terdaftar
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-ink">
              {counts.total}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono text-[11px] font-semibold text-accent">02</p>
            <p className="mt-1 text-xs font-semibold text-ink-muted">
              Status Keanggotaan
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              <span className="text-[var(--status-active-text)]">
                {counts.active} Aktif
              </span>
              <span className="mx-2 text-line-strong">·</span>
              <span className="text-ink-secondary">{counts.alumni} Alumni</span>
              <span className="mx-2 text-line-strong">·</span>
              <span className="text-ink-muted">{counts.inactive} Nonaktif</span>
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono text-[11px] font-semibold text-accent">03</p>
            <p className="mt-1 text-xs font-semibold text-ink-muted">
              Tautan &amp; Divisi Tercatat
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {counts.totalLinks} tautan publik · {divisions.length} divisi
            </p>
          </div>
        </div>

        {feedback ? (
          <div
            role="status"
            className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
                : "border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] text-[var(--status-inactive-text)]"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold underline underline-offset-2"
            >
              Tutup
            </button>
          </div>
        ) : null}

        {/* Filter Toolbar */}
        <div className="mb-4 grid gap-2.5 rounded-xl border border-line bg-surface p-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, slug, email, kode, atau jabatan..."
              aria-label="Cari anggota"
              className="h-10 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface"
            />
          </div>

          <select
            aria-label="Filter divisi"
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="h-10 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink sm:col-span-3"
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
            className="h-10 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink sm:col-span-3"
          >
            <option value="all">Semua Status</option>
            {MEMBER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface px-6 py-14 text-center">
            <p className="text-sm font-semibold text-ink">
              {members.length === 0
                ? "Belum ada anggota core yang terdaftar."
                : "Tidak ada anggota yang cocok dengan filter pencarian."}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {members.length === 0
                ? 'Klik "Tambah Anggota" untuk membuat akun dan QR Code lanyard pertama.'
                : "Ubah kata kunci atau reset filter divisi dan status."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-[0_8px_24px_-16px_rgba(16,27,49,0.1)]">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/80 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3.5">Anggota</th>
                  <th className="px-4 py-3.5">Profil &amp; Slug</th>
                  <th className="px-4 py-3.5">Divisi &amp; Jabatan</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-canvas/70"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <MemberAvatar
                          src={member.avatarUrl}
                          name={member.fullName}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold text-ink">
                              {member.fullName}
                            </span>
                            {member.memberCode ? (
                              <span className="rounded-md border border-accent-border bg-accent-subtle px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                                {member.memberCode}
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-xs text-ink-muted">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Link
                        href={`/${member.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-accent hover:underline"
                      >
                        <span>/{member.slug}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {member.links.length} tautan
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink">
                        {member.division}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {member.position} · Angkatan {member.batch}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={member.status} />
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQrMember(member)}
                          title="Preview & Download QR Code"
                          aria-label={`QR Code ${member.fullName}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent-border bg-accent-subtle px-2.5 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent hover:text-white"
                        >
                          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMemberId(member.id)}
                          title="Edit anggota & moderasi tautan"
                          aria-label={`Edit ${member.fullName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:bg-canvas hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetMember(member)}
                          title="Reset password"
                          aria-label={`Reset password ${member.fullName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:bg-canvas hover:text-ink"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(member)}
                          title="Hapus anggota"
                          aria-label={`Hapus ${member.fullName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[var(--danger)] disabled:opacity-40"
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
        )}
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
