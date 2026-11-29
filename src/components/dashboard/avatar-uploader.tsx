"use client";

import { useRef, useState, useTransition } from "react";
import { Trash2, Upload } from "lucide-react";
import {
  removeOwnAvatarAction,
  uploadOwnAvatarAction,
} from "@/actions/member";
import { compressAvatarToWebp } from "@/lib/image-compress";
import { MemberAvatar } from "@/components/ui/member-avatar";

interface AvatarUploaderProps {
  initialAvatarUrl: string | null;
  displayName: string;
  onStatusChange: (status: { type: "success" | "error"; text: string }) => void;
}

export function AvatarUploader({
  initialAvatarUrl,
  displayName,
  onStatusChange,
}: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [isPending, startTransition] = useTransition();

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    startTransition(async () => {
      try {
        const compressed = await compressAvatarToWebp(file);
        const formData = new FormData();
        formData.set("avatar", compressed);

        const result = await uploadOwnAvatarAction(formData);
        if (!result.ok) {
          onStatusChange({
            type: "error",
            text: result.error ?? "Gagal mengunggah foto profil.",
          });
          return;
        }

        setAvatarUrl(result.avatarUrl ?? null);
        onStatusChange({
          type: "success",
          text: `Foto profil diperbarui (${Math.round(compressed.size / 1024)} KB WebP).`,
        });
      } catch (error) {
        onStatusChange({
          type: "error",
          text:
            error instanceof Error
              ? error.message
              : "Gagal memproses gambar.",
        });
      } finally {
        if (inputRef.current) {
          inputRef.current.value = "";
        }
      }
    });
  }

  function handleRemove() {
    if (!avatarUrl) return;
    startTransition(async () => {
      const result = await removeOwnAvatarAction();
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal menghapus foto profil.",
        });
        return;
      }
      setAvatarUrl(null);
      onStatusChange({
        type: "success",
        text: result.message ?? "Foto profil dihapus.",
      });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <MemberAvatar src={avatarUrl} name={displayName} size="lg" />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={isPending}
            className="sr-only"
            id="avatar-upload-input"
          />
          <label
            htmlFor="avatar-upload-input"
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-subtle ${
              isPending ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isPending ? "Memproses WebP..." : "Ganti Foto"}</span>
          </label>

          {avatarUrl ? (
            <button
              type="button"
              onClick={handleRemove}
              disabled={isPending}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-[var(--danger)] disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          ) : null}
        </div>
        <p className="text-xs text-ink-muted">
          Otomatis di-crop persegi &amp; dikompresi ke WebP 400×400px sebelum
          diunggah.
        </p>
      </div>
    </div>
  );
}
