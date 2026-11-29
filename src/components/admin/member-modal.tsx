"use client";

import { useState, useTransition } from "react";
import { Lock, Plus, Trash2, Unlock, X } from "lucide-react";
import {
  adminCreateLinkAction,
  adminDeleteLinkAction,
  createMemberAction,
  updateMemberByAdminAction,
} from "@/actions/admin";
import {
  LINK_PLATFORMS,
  MEMBER_STATUSES,
  PLATFORM_LABELS,
  STATUS_LABELS,
  SUGGESTED_DIVISIONS,
  type LinkPlatform,
  type MemberStatus,
} from "@/lib/constants";
import { PlatformIcon } from "@/components/ui/platform-icon";

export interface AdminMemberLinkDTO {
  id: string;
  platform: LinkPlatform;
  title: string;
  url: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface AdminMemberDTO {
  id: string;
  email: string;
  role: "admin" | "member";
  slug: string;
  memberCode: string | null;
  fullName: string;
  displayName: string | null;
  division: string;
  position: string;
  batch: string;
  status: MemberStatus;
  bio: string | null;
  avatarUrl: string | null;
  links: AdminMemberLinkDTO[];
}

interface MemberModalProps {
  mode: "create" | "edit";
  member?: AdminMemberDTO;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function slugifyName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export function MemberModal({
  mode,
  member,
  onClose,
  onSuccess,
}: MemberModalProps) {
  const [fullName, setFullName] = useState(member?.fullName ?? "");
  const [slug, setSlug] = useState(member?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [slugUnlocked, setSlugUnlocked] = useState(mode === "create");
  const [error, setError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [newPlatform, setNewPlatform] = useState<LinkPlatform>("github");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  function handleFullNameChange(value: string) {
    setFullName(value);
    if (!slugTouched) {
      setSlug(slugifyName(value));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (
      mode === "edit" &&
      member &&
      slug.trim().toLowerCase() !== member.slug.trim().toLowerCase()
    ) {
      const confirmed = window.confirm(
        `PERINGATAN QR LANYARD:\n\nMengubah URL Slug dari "/${member.slug}" menjadi "/${slug.trim().toLowerCase()}" akan membuat QR Code lanyard yang sudah dicetak TIDAK BERFUNGSI.\n\nYakin ingin tetap mengubah slug?`
      );
      if (!confirmed) return;
    }

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createMemberAction(formData)
          : await updateMemberByAdminAction(formData);

      if (!result.ok) {
        setError(result.error ?? "Gagal menyimpan data anggota.");
        return;
      }

      onSuccess(result.message ?? "Data anggota berhasil disimpan.");
      onClose();
    });
  }

  function handleAddLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member) return;
    setLinkError(null);

    const formData = new FormData();
    formData.set("platform", newPlatform);
    formData.set("title", newTitle);
    formData.set("url", newUrl);
    formData.set("isVisible", "true");

    startTransition(async () => {
      const result = await adminCreateLinkAction(member.id, formData);
      if (!result.ok) {
        setLinkError(result.error ?? "Gagal menambahkan tautan.");
        return;
      }
      setNewTitle("");
      setNewUrl("");
      onSuccess(result.message ?? "Tautan ditambahkan.");
    });
  }

  function handleDeleteLink(linkId: string) {
    setLinkError(null);
    startTransition(async () => {
      const result = await adminDeleteLinkAction(linkId);
      if (!result.ok) {
        setLinkError(result.error ?? "Gagal menghapus tautan.");
        return;
      }
      onSuccess(result.message ?? "Tautan dihapus.");
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101b31]/55 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <h2
              id="member-modal-title"
              className="text-base font-semibold text-ink"
            >
              {mode === "create"
                ? "Tambah Anggota Core Baru"
                : `Edit & Moderasi — ${member?.fullName}`}
            </h2>
            <p className="text-xs text-ink-secondary">
              {mode === "create"
                ? "Buat akun login sekaligus profil lanyard resmi anggota."
                : "Perbarui data resmi organisasi, bio, atau moderasi tautan anggota."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {member ? <input type="hidden" name="id" value={member.id} /> : null}

          {error ? (
            <div
              role="alert"
              className="rounded-md border border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] px-3.5 py-2.5 text-sm text-[var(--status-inactive-text)]"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-ink"
              >
                Nama Lengkap <span className="text-accent">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => handleFullNameChange(e.target.value)}
                placeholder="Nama lengkap anggota"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-ink"
                >
                  URL Slug <span className="text-accent">*</span>
                </label>
                {mode === "edit" ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (slugUnlocked && member) {
                        setSlug(member.slug);
                        setSlugUnlocked(false);
                      } else {
                        setSlugUnlocked(true);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted transition-colors hover:text-accent"
                  >
                    {slugUnlocked ? (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Kunci &amp; batal ubah</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3 w-3" aria-hidden="true" />
                        <span>Buka kunci</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>
              <div
                className={`flex items-center rounded-md border ${
                  !slugUnlocked
                    ? "border-line bg-canvas"
                    : mode === "edit"
                      ? "border-amber-400 bg-amber-50/40"
                      : "border-line bg-surface"
                }`}
              >
                <span className="border-r border-line bg-subtle px-2.5 py-2 font-mono text-xs text-ink-muted">
                  /
                </span>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  required
                  readOnly={!slugUnlocked}
                  value={slug}
                  onChange={(e) => {
                    if (!slugUnlocked) return;
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="nama-anggota"
                  className={`h-10 w-full rounded-r-md bg-transparent px-2.5 font-mono text-sm placeholder:text-ink-muted ${
                    !slugUnlocked
                      ? "cursor-not-allowed text-ink-muted"
                      : "text-ink"
                  }`}
                />
              </div>
              {mode === "edit" ? (
                <p
                  className={`text-[11px] leading-snug ${
                    slugUnlocked ? "font-medium text-amber-700" : "text-ink-muted"
                  }`}
                >
                  {slugUnlocked
                    ? "Hati-hati: mengubah slug akan memutus QR Code lanyard yang sudah dicetak."
                    : "Terkunci otomatis agar QR Code lanyard tidak sengaja berubah."}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-ink"
              >
                Email Login <span className="text-accent">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                defaultValue={member?.email ?? ""}
                placeholder="anggota@bidarcyberarmy.org"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            {mode === "create" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-ink"
                >
                  Password Awal <span className="text-accent">*</span>
                </label>
                <input
                  id="password"
                  name="password"
                  type="text"
                  required
                  minLength={8}
                  placeholder="Minimal 8 karakter"
                  className="h-10 w-full rounded-md border border-line bg-surface px-3 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label
                  htmlFor="displayName"
                  className="block text-sm font-medium text-ink"
                >
                  Display Name (Opsional)
                </label>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  defaultValue={member?.displayName ?? ""}
                  placeholder="Nama panggilan di kartu publik"
                  className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="division"
                className="block text-sm font-medium text-ink"
              >
                Divisi <span className="text-accent">*</span>
              </label>
              <input
                id="division"
                name="division"
                type="text"
                list="division-suggestions"
                required
                defaultValue={member?.division ?? ""}
                placeholder="Contoh: Education & Research (Cyber Security / CTF)"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
              />
              <datalist id="division-suggestions">
                {SUGGESTED_DIVISIONS.map((div) => (
                  <option key={div} value={div} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="position"
                className="block text-sm font-medium text-ink"
              >
                Jabatan <span className="text-accent">*</span>
              </label>
              <input
                id="position"
                name="position"
                type="text"
                required
                defaultValue={member?.position ?? ""}
                placeholder="Contoh: Core Researcher"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="batch"
                className="block text-sm font-medium text-ink"
              >
                Angkatan <span className="text-accent">*</span>
              </label>
              <input
                id="batch"
                name="batch"
                type="text"
                required
                defaultValue={member?.batch ?? ""}
                placeholder="Contoh: 2024"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="memberCode"
                className="block text-sm font-medium text-ink"
              >
                Kode Anggota (Opsional)
              </label>
              <input
                id="memberCode"
                name="memberCode"
                type="text"
                defaultValue={member?.memberCode ?? ""}
                placeholder="Contoh: BDCA-24-001"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="status"
                className="block text-sm font-medium text-ink"
              >
                Status Keanggotaan
              </label>
              <select
                id="status"
                name="status"
                defaultValue={member?.status ?? "active"}
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink"
              >
                {MEMBER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            {mode === "edit" ? (
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="bio"
                  className="block text-sm font-medium text-ink"
                >
                  Bio Profil (Moderasi, maks. 160 karakter)
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={2}
                  maxLength={160}
                  defaultValue={member?.bio ?? ""}
                  placeholder="Bio singkat anggota"
                  className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-subtle"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bdca-btn-primary h-10 rounded-[10px] px-5 text-sm font-bold"
            >
              {isPending
                ? "Menyimpan..."
                : mode === "create"
                  ? "Buat Anggota"
                  : "Simpan Perubahan"}
            </button>
          </div>
        </form>

        {mode === "edit" && member ? (
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">
              Moderasi Tautan ({member.links.length})
            </h3>
            <p className="mb-3 text-xs text-ink-secondary">
              Kelola tautan yang tampil pada kartu profil /{member.slug}.
            </p>

            {linkError ? (
              <div
                role="alert"
                className="mb-3 rounded-md border border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] px-3 py-2 text-xs text-[var(--status-inactive-text)]"
              >
                {linkError}
              </div>
            ) : null}

            {member.links.length > 0 ? (
              <ul className="mb-4 divide-y divide-line rounded-md border border-line">
                {member.links.map((link) => (
                  <li
                    key={link.id}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PlatformIcon
                        platform={link.platform}
                        className="h-4 w-4 shrink-0 text-ink-secondary"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {link.title}
                          {!link.isVisible ? (
                            <span className="ml-2 text-xs font-normal text-ink-muted">
                              (Tersembunyi)
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate font-mono text-xs text-ink-muted">
                          {link.url}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(link.id)}
                      disabled={isPending}
                      aria-label={`Hapus tautan ${link.title}`}
                      className="rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 rounded-md border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
                Anggota ini belum menambahkan tautan.
              </p>
            )}

            <form
              onSubmit={handleAddLink}
              className="grid gap-2 rounded-md border border-line bg-canvas p-3 sm:grid-cols-12"
            >
              <select
                aria-label="Platform tautan"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value as LinkPlatform)}
                className="h-9 rounded-md border border-line bg-surface px-2 text-xs text-ink sm:col-span-3"
              >
                {LINK_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {PLATFORM_LABELS[p]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Judul tautan"
                className="h-9 rounded-md border border-line bg-surface px-2.5 text-xs text-ink placeholder:text-ink-muted sm:col-span-3"
              />
              <input
                type="url"
                required
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="h-9 rounded-md border border-line bg-surface px-2.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-muted sm:col-span-4"
              />
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-inverse px-3 text-xs font-medium text-ink-inverse hover:opacity-90 disabled:opacity-60 sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah</span>
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
