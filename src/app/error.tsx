"use client";

import Link from "next/link";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="bdca-backdrop flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-7 text-center shadow-[0_12px_32px_-16px_rgba(16,27,49,0.12)]">
        <img
          src="/logo-mark.jpg"
          alt="Logo BDCA"
          width={44}
          height={44}
          className="mx-auto mb-4 h-11 w-11 rounded-full border border-line bg-white object-contain p-0.5"
        />
        <h1 className="text-lg font-bold text-ink">Terjadi Gangguan</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Sistem sedang mengalami kendala sementara. Silakan coba muat ulang
          halaman.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={reset}
            className="bdca-btn-primary inline-flex h-11 w-full items-center justify-center rounded-[10px] px-4 text-sm font-bold"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex h-10 w-full items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-canvas"
          >
            Kembali ke Direktori
          </Link>
        </div>
      </div>
    </main>
  );
}
