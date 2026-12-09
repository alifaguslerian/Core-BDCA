"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createOwnLinkAction,
  deleteOwnLinkAction,
  reorderOwnLinkAction,
  toggleOwnLinkVisibilityAction,
  updateOwnLinkAction,
} from "@/actions/member";
import {
  LINK_PLATFORMS,
  PLATFORM_LABELS,
  PLATFORM_URL_PLACEHOLDERS,
  type LinkPlatform,
} from "@/lib/constants";
import { PlatformIcon } from "@/components/ui/platform-icon";

export interface MemberLinkDTO {
  id: string;
  platform: LinkPlatform;
  title: string;
  url: string;
  sortOrder: number;
  isVisible: boolean;
}

interface LinksManagerProps {
  links: MemberLinkDTO[];
  onStatusChange: (status: { type: "success" | "error"; text: string }) => void;
}

export function LinksManager({ links, onStatusChange }: LinksManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [newPlatform, setNewPlatform] = useState<LinkPlatform>("github");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlatform, setEditPlatform] = useState<LinkPlatform>("website");
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");

  function beginEdit(link: MemberLinkDTO) {
    setEditingId(link.id);
    setEditPlatform(link.platform);
    setEditTitle(link.title);
    setEditUrl(link.url);
  }

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("platform", newPlatform);
    formData.set("title", newTitle);
    formData.set("url", newUrl);

    startTransition(async () => {
      const result = await createOwnLinkAction(formData);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal menambah tautan.",
        });
        return;
      }
      setNewTitle("");
      setNewUrl("");
      onStatusChange({
        type: "success",
        text: result.message ?? "Tautan ditambahkan.",
      });
      router.refresh();
    });
  }

  function handleSaveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) return;

    const formData = new FormData();
    formData.set("id", editingId);
    formData.set("platform", editPlatform);
    formData.set("title", editTitle);
    formData.set("url", editUrl);

    startTransition(async () => {
      const result = await updateOwnLinkAction(formData);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal memperbarui tautan.",
        });
        return;
      }
      setEditingId(null);
      onStatusChange({
        type: "success",
        text: result.message ?? "Tautan diperbarui.",
      });
      router.refresh();
    });
  }

  function handleToggle(linkId: string) {
    startTransition(async () => {
      const result = await toggleOwnLinkVisibilityAction(linkId);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal mengubah status tampil.",
        });
        return;
      }
      onStatusChange({
        type: "success",
        text: result.message ?? "Visibilitas tautan diperbarui.",
      });
      router.refresh();
    });
  }

  function handleReorder(linkId: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await reorderOwnLinkAction(linkId, direction);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal mengubah urutan tautan.",
        });
        return;
      }
      router.refresh();
    });
  }

  function handleDelete(link: MemberLinkDTO) {
    const confirmed = window.confirm(`Hapus tautan "${link.title}"?`);
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteOwnLinkAction(link.id);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal menghapus tautan.",
        });
        return;
      }
      onStatusChange({
        type: "success",
        text: result.message ?? "Tautan dihapus.",
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-md border border-line bg-canvas p-4"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
          Tambah Tautan Baru
        </p>
        <div className="grid gap-2.5 sm:grid-cols-12">
          <select
            aria-label="Platform"
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value as LinkPlatform)}
            className="h-10 rounded-md border border-line bg-surface px-2.5 text-sm text-ink sm:col-span-3"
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
            maxLength={60}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Label (mis. GitHub)"
            aria-label="Judul tautan"
            className="h-10 rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted sm:col-span-4"
          />

          <input
            type="text"
            required
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder={PLATFORM_URL_PLACEHOLDERS[newPlatform]}
            aria-label="URL atau kontak tautan"
            className="h-10 rounded-md border border-line bg-surface px-3 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-muted sm:col-span-5"
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs text-ink-muted">
            Bisa langsung isi alamat email, nomor WA/HP (<code className="font-mono">0812...</code>), atau URL <code className="font-mono">https://</code>.
          </p>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-inverse px-3.5 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </div>
      </form>

      {links.length === 0 ? (
        <div className="rounded-md border border-dashed border-line px-4 py-8 text-center">
          <p className="text-sm font-medium text-ink">Belum ada tautan</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Tambahkan tautan GitHub, LinkedIn, Instagram, atau portofolio Anda
            di formulir atas agar tampil pada halaman profil publik.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {links.map((link, index) => {
            const isEditing = editingId === link.id;

            if (isEditing) {
              return (
                <li
                  key={link.id}
                  className="rounded-md border border-ink bg-surface p-3.5"
                >
                  <form onSubmit={handleSaveEdit} className="space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-12">
                      <select
                        aria-label="Edit platform"
                        value={editPlatform}
                        onChange={(e) =>
                          setEditPlatform(e.target.value as LinkPlatform)
                        }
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
                        maxLength={60}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit judul"
                        className="h-9 rounded-md border border-line bg-surface px-2.5 text-xs text-ink sm:col-span-4"
                      />
                      <input
                        type="text"
                        required
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        placeholder={PLATFORM_URL_PLACEHOLDERS[editPlatform]}
                        aria-label="Edit URL"
                        className="h-9 rounded-md border border-line bg-surface px-2.5 font-mono text-xs text-ink sm:col-span-5"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-xs font-medium text-ink-secondary hover:bg-subtle"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Batal</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-accent px-3 text-xs font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Simpan</span>
                      </button>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={link.id}
                className={`flex flex-col justify-between gap-3 rounded-md border border-line bg-surface p-3.5 sm:flex-row sm:items-center ${
                  link.isVisible ? "" : "opacity-65"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-ink-secondary">
                    <PlatformIcon
                      platform={link.platform}
                      url={link.url}
                      className="h-4 w-4"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-ink">
                        {link.title}
                      </span>
                      {!link.isVisible ? (
                        <span className="rounded border border-line bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                          Disembunyikan
                        </span>
                      ) : null}
                    </div>
                    <p className="truncate font-mono text-xs text-ink-muted">
                      {link.url}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={isPending || index === 0}
                    onClick={() => handleReorder(link.id, "up")}
                    title="Pindah ke atas"
                    aria-label={`Naikkan urutan ${link.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle hover:text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || index === links.length - 1}
                    onClick={() => handleReorder(link.id, "down")}
                    title="Pindah ke bawah"
                    aria-label={`Turunkan urutan ${link.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle hover:text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggle(link.id)}
                    title={
                      link.isVisible ? "Sembunyikan tautan" : "Tampilkan tautan"
                    }
                    aria-label={
                      link.isVisible
                        ? `Sembunyikan ${link.title}`
                        : `Tampilkan ${link.title}`
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle hover:text-ink disabled:opacity-40"
                  >
                    {link.isVisible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => beginEdit(link)}
                    title="Edit tautan"
                    aria-label={`Edit ${link.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle hover:text-ink disabled:opacity-40"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(link)}
                    title="Hapus tautan"
                    aria-label={`Hapus ${link.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle hover:text-[var(--danger)] disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
