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
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src="/logo-mark.jpg"
              alt="Logo BDCA"
              width={34}
              height={34}
              className="h-8 w-8 shrink-0 rounded-full border border-line bg-white object-contain p-0.5"
            />
            <span className="truncate text-sm font-bold tracking-tight text-ink">
              Dashboard<span className="hidden sm:inline"> Anggota</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {member.role === "admin" ? (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:bg-subtle sm:px-3"
              >
                <Shield className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            ) : null}
            <Link
              href={`/${member.slug}`}
              target="_blank"
              className="bdca-btn-primary inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-xs font-bold sm:px-3.5"
            >
              <span className="sm:hidden">Profil</span>
              <span className="hidden sm:inline">Lihat Profil</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Keluar"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-subtle hover:text-ink sm:px-3"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-12 pt-3 sm:px-6">
        {feedback ? (
          <div
            role="status"
            className={`mb-5 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
              feedback.type === "success"
                ? "border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
                : "border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] text-[var(--status-inactive-text)]"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold underline"
            >
              Tutup
            </button>
          </div>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT: Clean Read-Only Official Info & QR */}
          <aside className="lg:col-span-4">
            <section className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Data Resmi BDCA</span>
                </span>
                <StatusBadge status={member.status} />
              </div>

              <h1 className="mt-3 text-lg font-bold tracking-tight text-ink">
                {member.fullName}
              </h1>
              <p className="text-xs text-ink-secondary">{member.position}</p>

              <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Divisi</dt>
                  <dd className="text-right font-semibold text-ink">
                    {member.division}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Angkatan</dt>
                  <dd className="font-semibold text-ink">{member.batch}</dd>
                </div>
                {member.memberCode ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Kode</dt>
                    <dd className="font-mono font-semibold text-accent">
                      {member.memberCode}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-2.5 py-2">
                  <span className="truncate font-mono text-[11px] text-ink-secondary">
                    {publicUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[var(--status-active-text)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? "Disalin" : "Salin"}</span>
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <a
                    href={`/api/qr/${encodeURIComponent(member.slug)}?format=svg`}
                    download={`bdca-qr-${member.slug}.svg`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface text-xs font-semibold text-ink hover:bg-canvas"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>QR SVG</span>
                  </a>
                  <a
                    href={`/api/qr/${encodeURIComponent(member.slug)}?format=png`}
                    download={`bdca-qr-${member.slug}.png`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface text-xs font-semibold text-ink hover:bg-canvas"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>QR PNG</span>
                  </a>
                </div>
              </div>
            </section>
          </aside>

          {/* RIGHT: Clean Editable Profile + Links */}
          <div className="space-y-5 lg:col-span-8">
            <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <h2 className="mb-4 text-base font-bold text-ink">
                Edit Profil Publik
              </h2>
              <div className="mb-5 border-b border-line pb-5">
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

            <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <h2 className="mb-1 text-base font-bold text-ink">
                Daftar Tautan
              </h2>
              <p className="mb-4 text-xs text-ink-muted">
                Tautan yang tampil saat QR Code lanyard Anda di-scan.
              </p>
              <LinksManager links={links} onStatusChange={setFeedback} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
