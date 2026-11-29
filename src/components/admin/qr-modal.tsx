"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download, X } from "lucide-react";

interface QrModalProps {
  memberName: string;
  slug: string;
  publicUrl: string;
  onClose: () => void;
}

export function QrModal({
  memberName,
  slug,
  publicUrl,
  onClose,
}: QrModalProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101b31]/55 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
        <div className="flex items-start justify-between gap-4 bg-inverse px-6 py-4 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
              Cetak Lanyard / ID Card
            </p>
            <h2 id="qr-modal-title" className="text-base font-bold text-white">
              QR Code Lanyard
            </h2>
            <p className="text-xs text-slate-300">{memberName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog QR"
            className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col items-center rounded-xl border border-line bg-canvas p-5">
            <div className="rounded-xl border border-line bg-white p-3.5 shadow-sm">
              <img
                src={`/api/qr/${encodeURIComponent(slug)}?format=svg&preview=1`}
                alt={`QR Code untuk ${memberName}`}
                width={200}
                height={200}
                className="h-48 w-48"
              />
            </div>
            <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2">
              <span className="truncate font-mono text-xs text-ink-secondary">
                {publicUrl}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  aria-label="Salin URL profil"
                  className="rounded-md p-1 text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--status-active-text)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <a
                  href={`/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka profil publik"
                  className="rounded-md p-1 text-ink-muted transition-colors hover:bg-subtle hover:text-accent"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={`/api/qr/${encodeURIComponent(slug)}?format=svg`}
              download={`bdca-qr-${slug}.svg`}
              className="bdca-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-[10px] px-3 text-xs font-bold sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>SVG (Cetak)</span>
            </a>
            <a
              href={`/api/qr/${encodeURIComponent(slug)}?format=png`}
              download={`bdca-qr-${slug}.png`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-canvas sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>PNG (1024px)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
