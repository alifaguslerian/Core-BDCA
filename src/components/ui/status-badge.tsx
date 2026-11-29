import type { MemberStatus } from "@/lib/constants";
import { STATUS_LABELS } from "@/lib/constants";

interface StatusBadgeProps {
  status: MemberStatus;
}

const STATUS_CLASSES: Record<MemberStatus, string> = {
  active:
    "border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]",
  alumni:
    "border-[var(--status-alumni-border)] bg-[var(--status-alumni-bg)] text-[var(--status-alumni-text)]",
  inactive:
    "border-[var(--status-inactive-border)] bg-[var(--status-inactive-bg)] text-[var(--status-inactive-text)]",
};

const DOT_CLASSES: Record<MemberStatus, string> = {
  active: "bg-emerald-500",
  alumni: "bg-slate-400",
  inactive: "bg-red-500",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight ${STATUS_CLASSES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[status]}`}
        aria-hidden="true"
      />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}
