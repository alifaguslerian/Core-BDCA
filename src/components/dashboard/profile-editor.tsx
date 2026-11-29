"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOwnProfileAction } from "@/actions/member";

interface ProfileEditorProps {
  fullName: string;
  initialDisplayName: string | null;
  initialBio: string | null;
  onStatusChange: (status: { type: "success" | "error"; text: string }) => void;
}

export function ProfileEditor({
  fullName,
  initialDisplayName,
  initialBio,
  onStatusChange,
}: ProfileEditorProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName ?? "");
  const [bio, setBio] = useState(initialBio ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("displayName", displayName);
    formData.set("bio", bio);

    startTransition(async () => {
      const result = await updateOwnProfileAction(formData);
      if (!result.ok) {
        onStatusChange({
          type: "error",
          text: result.error ?? "Gagal memperbarui profil.",
        });
        return;
      }
      onStatusChange({
        type: "success",
        text: result.message ?? "Profil diperbarui.",
      });
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="displayName"
          className="block text-xs font-semibold text-ink"
        >
          Display Name
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          maxLength={60}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={fullName}
          className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface"
        />
        <p className="text-xs text-ink-muted">
          Kosongkan untuk menampilkan nama lengkap resmi ({fullName}).
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="bio" className="block text-xs font-semibold text-ink">
            Bio Singkat
          </label>
          <span className="font-mono text-xs text-ink-muted">
            {bio.length}/160
          </span>
        </div>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={160}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Fokus riset, minat keamanan siber, atau perkenalan singkat..."
          className="w-full rounded-[10px] border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="bdca-btn-primary h-10 rounded-[10px] px-5 text-sm font-bold"
        >
          {isPending ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </div>
    </form>
  );
}
