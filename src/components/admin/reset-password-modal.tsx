"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, RefreshCw, X } from "lucide-react";
import { resetMemberPasswordAction } from "@/actions/admin";

interface ResetPasswordModalProps {
  memberId: string;
  memberName: string;
  memberEmail: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function generateStrongPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function ResetPasswordModal({
  memberId,
  memberName,
  memberEmail,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleGenerate() {
    setPassword(generateStrongPassword());
    setCopied(false);
  }

  async function handleCopy() {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("id", memberId);
    formData.set("newPassword", password);

    startTransition(async () => {
      const result = await resetMemberPasswordAction(formData);
      if (!result.ok) {
        setError(result.error ?? "Gagal mereset password.");
        return;
      }
      onSuccess(result.message ?? "Password berhasil direset.");
      onClose();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-pw-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-subtle text-ink">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="reset-pw-title"
                className="text-base font-semibold text-ink"
              >
                Reset Password
              </h2>
              <p className="text-xs text-ink-secondary">
                {memberName} ({memberEmail})
              </p>
            </div>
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
          {error ? (
            <div
              role="alert"
              className="rounded-md border border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] px-3 py-2 text-sm text-[var(--status-inactive-text)]"
            >
              {error}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="newPassword"
                className="text-sm font-medium text-ink"
              >
                Password Baru
              </label>
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Generate acak</span>
              </button>
            </div>
            <div className="flex gap-2">
              <input
                id="newPassword"
                name="newPassword"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Minimal 8 karakter"
                className="h-10 flex-1 rounded-md border border-line bg-surface px-3 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted"
              />
              <button
                type="button"
                onClick={handleCopy}
                disabled={!password}
                aria-label="Salin password"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary transition-colors hover:bg-subtle disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--status-active-text)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Salin password sebelum menyimpan agar dapat dibagikan langsung ke
              anggota.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              className="h-10 rounded-md bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? "Menyimpan..." : "Simpan Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
