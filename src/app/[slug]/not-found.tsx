import Link from "next/link";

export default function MemberNotFoundPage() {
  return (
    <main className="bdca-backdrop flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-7 text-center shadow-[0_12px_32px_-16px_rgba(16,27,49,0.12)]">
        <img
          src="/logo-mark.jpg"
          alt="Logo BDCA"
          width={48}
          height={48}
          className="mx-auto mb-4 h-12 w-12 rounded-full border border-line bg-white object-contain p-0.5"
        />
        <p className="font-mono text-xs font-semibold text-accent">404</p>
        <h1 className="mt-1 text-lg font-bold text-ink">Anggota Tidak Aktif</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Profil anggota yang Anda cari tidak ditemukan atau sudah tidak aktif
          di direktori Bina Darma Cyber Army.
        </p>
        <Link
          href="/"
          className="bdca-btn-primary mt-6 inline-flex h-11 w-full items-center justify-center rounded-[10px] px-4 text-sm font-bold"
        >
          Kembali ke Direktori
        </Link>
      </div>
    </main>
  );
}
