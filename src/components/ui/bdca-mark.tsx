interface BdcaMarkProps {
  className?: string;
}

/**
 * Minimalist secondary vector emblem derived from the official BDCA logo:
 * wireframe globe wrapped by a sweeping fiber-optic arc with 3 color strands.
 */
export function BdcaGlobeMark({ className = "h-5 w-5" }: BdcaMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M15.5 3.5C8.6 3.5 3 9.1 3 16C3 22.9 8.6 28.5 15.5 28.5C21.2 28.5 26 24.7 27.5 19.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M15.5 3.5C19.2 3.5 22.5 5 24.8 7.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
      <circle
        cx="16.5"
        cy="16.5"
        r="8.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse
        cx="16.5"
        cy="16.5"
        rx="4"
        ry="8.2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M8.8 14.2H24.2M8.8 18.8H24.2"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <circle cx="25.8" cy="8.6" r="1.4" fill="#22C55E" />
      <circle cx="27.6" cy="11.4" r="1.4" fill="#F97316" />
      <circle cx="28.3" cy="14.6" r="1.4" fill="#3B82F6" />
    </svg>
  );
}

/**
 * Engraved wireframe globe guilloché watermark used subtly in card headers
 * and credentials to echo BDCA's identity without visual clutter.
 */
export function BdcaGlobeWatermark({ className = "h-64 w-64" }: BdcaMarkProps) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M118 14C60.5 14 14 60.5 14 118C14 175.5 60.5 222 118 222C167 222 208 188 219 142"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M118 14C150 14 179 28 199 51"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 6"
        strokeLinecap="round"
      />
      <circle
        cx="122"
        cy="122"
        r="76"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <ellipse
        cx="122"
        cy="122"
        rx="48"
        ry="76"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <ellipse
        cx="122"
        cy="122"
        rx="22"
        ry="76"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <ellipse
        cx="122"
        cy="122"
        rx="76"
        ry="26"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <ellipse
        cx="122"
        cy="122"
        rx="76"
        ry="54"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <line
        x1="46"
        y1="122"
        x2="198"
        y2="122"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <line
        x1="122"
        y1="46"
        x2="122"
        y2="198"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}
