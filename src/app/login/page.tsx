import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login Anggota",
  description: "Masuk ke BDCA Core untuk mengelola profil anggota inti.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="bdca-backdrop flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Direktori</span>
          </Link>
          <span className="font-mono text-[11px] text-ink-muted">
            core.bidarcyberarmy.org
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_14px_36px_-18px_rgba(16,27,49,0.14)]">
          {/* Top Navy Brand Header */}
          <div className="bg-inverse px-6 py-5 text-ink-inverse">
            <div className="flex items-center gap-3">
              <img
                src="/logo-mark.webp"
                alt="Logo BDCA"
                width={40}
                height={40}
                decoding="async"
                className="h-10 w-10 shrink-0 rounded-full border border-white/20 bg-white object-contain p-0.5"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  Bina Darma Cyber Army
                </p>
                <h1 className="text-lg font-bold tracking-tight text-white">
                  Portal BDCA Core
                </h1>
              </div>
            </div>
          </div>

          <div className="p-6">
            <LoginForm />

            <div className="mt-5 rounded-xl border border-line bg-canvas p-3.5">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <p>
                  <strong className="font-semibold text-ink">
                    Pemisahan akses otomatis:
                  </strong>{" "}
                  akun <strong>Admin</strong> masuk ke{" "}
                  <code className="font-mono text-[11px] text-accent">/admin</code>
                  , sedangkan akun <strong>Anggota</strong> masuk ke{" "}
                  <code className="font-mono text-[11px] text-accent">
                    /dashboard
                  </code>
                  . Hubungi admin jika lupa password.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
