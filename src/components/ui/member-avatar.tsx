interface MemberAvatarProps {
  src: string | null | undefined;
  name: string;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BD";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

const SIZE_MAP = {
  sm: { box: "h-10 w-10 text-xs", px: 40 },
  md: { box: "h-14 w-14 text-sm", px: 56 },
  lg: { box: "h-24 w-24 text-xl", px: 96 },
};

export function MemberAvatar({
  src,
  name,
  size = "md",
  priority = false,
}: MemberAvatarProps) {
  const { box, px } = SIZE_MAP[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={px}
        height={px}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={`${box} shrink-0 rounded-full border border-line bg-subtle object-cover`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${box} flex shrink-0 items-center justify-center rounded-full border border-line bg-subtle font-mono font-medium text-ink-secondary`}
    >
      {getInitials(name)}
    </div>
  );
}
