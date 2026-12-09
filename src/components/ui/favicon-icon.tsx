"use client";

import { useState, type ReactNode } from "react";

interface FaviconIconProps {
  hostname: string;
  className?: string;
  fallback: ReactNode;
}

/**
 * Renders the target domain's official favicon (64px) lazily with automatic
 * fallback to the built-in vector icon if the domain has no favicon or fails to load.
 */
export function FaviconIcon({
  hostname,
  className = "h-4 w-4 shrink-0",
  fallback,
}: FaviconIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback}</>;
  }

  const src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-[4px] object-contain`}
    />
  );
}
