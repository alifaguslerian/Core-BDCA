"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Lock,
  LogOut,
  Shield,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import type { MemberStatus } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/status-badge";
import { AvatarUploader } from "./avatar-uploader";
import { ProfileEditor } from "./profile-editor";
import { LinksManager, type MemberLinkDTO } from "./links-manager";

interface MemberDashboardProps {
  member: {
    id: string;
    role: "admin" | "member";
    email: string;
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
  };
  links: MemberLinkDTO[];
  publicUrl: string;
}

export function MemberDashboard({
  member,
  links,
  publicUrl,
}: MemberDashboardProps) {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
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
                <span className="rounded-md border border-accent-border bg-accent-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  Portal Anggota
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-ink-muted">{member.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {member.role === "admin" ? (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-canvas"
              >
                <Shield className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            ) : null}
            <Link
              href={`/${member.slug}`}
              target="_blank"
              className="bdca-btn-primary inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-xs font-bold"
            >
              <span>Lihat Profil Publik</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-canvas hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            Dashboard Self-Service Anggota
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Halo, {member.displayName || member.fullName}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Perbarui foto profil, bio singkat, dan daftar tautan yang tampil
            saat QR Code lanyard Anda di-scan.
          </p>
        </div>

        {feedback ? (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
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

        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Official Read-Only Identity Card + QR Downloads */}
          <aside className="space-y-5 lg:col-span-5">
            <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_10px_28px_-16px_rgba(16,27,49,0.12)]">
              <div className="bg-inverse px-5 py-4 text-white">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock
                      className="h-3.5 w-3.5 text-sky-300"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-300">
                      Identitas Resmi · Read-Only
                    </span>
                  </div>
                  <StatusBadge status={member.status} />
                </div>
                <p className="mt-1.5 text-base font-bold text-white">
                  {member.fullName}
                </p>
                <p className="text-xs text-slate-300">
                  Dikelola oleh Admin BDCA
                </p>
              </div>

              <div className="p-5">
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div className="col-span-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Divisi
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {member.division}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Jabatan
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {member.position}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Angkatan / Kode
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {member.batch}
                      {member.memberCode ? (
                        <span className="ml-1.5 font-mono text-xs text-accent">
                          ({member.memberCode})
                        </span>
                      ) : null}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    URL Profil &amp; QR Lanyard Pribadi
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2">
                    <span className="truncate font-mono text-xs text-ink-secondary">
                      {publicUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--status-active-text)]" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={`/api/qr/${encodeURIComponent(member.slug)}?format=svg`}
                      download={`bdca-qr-${member.slug}.svg`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:bg-accent-subtle hover:text-accent"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh QR SVG</span>
                    </a>
                    <a
                      href={`/api/qr/${encodeURIComponent(member.slug)}?format=png`}
                      download={`bdca-qr-${member.slug}.png`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:bg-accent-subtle hover:text-accent"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh QR PNG</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </aside>

          {/* RIGHT COLUMN: Editable Profile & Links Manager */}
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-2xl border border-line bg-surface p-6 shadow-[0_8px_24px_-16px_rgba(16,27,49,0.08)]">
              <div className="mb-5 flex items-center justify-between gap-2 border-b border-line pb-4">
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Profil Publik
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Foto profil, display name, dan bio dapat diubah kapan saja.
                  </p>
                </div>
                <span className="rounded-md bg-accent-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  Dapat Diedit
                </span>
              </div>

              <div className="mb-6 border-b border-line pb-6">
                <AvatarUploader
                  initialAvatarUrl={member.avatarUrl}
                  displayName={member.displayName || member.fullName}
                  onStatusChange={setFeedback}
                />
              </div>

              <ProfileEditor
                fullName={member.fullName}
                initialDisplayName={member.displayName}
                initialBio={member.bio}
                onStatusChange={setFeedback}
              />
            </section>

            <section className="rounded-2xl border border-line bg-surface p-6 shadow-[0_8px_24px_-16px_rgba(16,27,49,0.08)]">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-4">
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Daftar Tautan
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Tautan sosial media, GitHub, atau portofolio pada halaman /
                    {member.slug}.
                  </p>
                </div>
                <span className="rounded-md bg-accent-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  {links.length} Tautan
                </span>
              </div>
              <LinksManager links={links} onStatusChange={setFeedback} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
