"use client";

import { useActionState } from "react";
import { loginAction, type LoginActionState } from "@/actions/auth";

const initialState: LoginActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--status-inactive-text)]"
        >
          {state.error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-xs font-semibold text-ink">
          Email Akun
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@bidarcyberarmy.org"
          className="h-11 w-full rounded-[10px] border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:bg-surface"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-xs font-semibold text-ink"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Masukkan password"
          className="h-11 w-full rounded-[10px] border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:bg-surface"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bdca-btn-primary flex h-11 w-full items-center justify-center rounded-[10px] px-4 text-sm font-bold"
      >
        {isPending ? "Memverifikasi..." : "Masuk ke Portal"}
      </button>
    </form>
  );
}
