// Enako sticky-note mark, redrawn from the brand guide.
export function NoteMark({ size = 40, color = 'currentColor', strokeWidth = 5 }) {
  return (
    <svg width={size} height={size * 1.08} viewBox="0 0 100 108" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 14H15q-3 0-3 3v83q0 3 3 3" />
      <path d="M38 14h47q3 0 3 3l-1 74q0 3-3 3" />
      <path d="M15 103q22-3 46-12l20-8q3-1 4 2l2 6" />
      <path d="M21 102l63-8" />
      <rect x="25" y="3" width="11" height="22" rx="5" transform="rotate(-8 30 14)" />
      <path d="M33 54l7 14q2 4 5 0q9-15 22-23" />
    </svg>
  );
}

export default function Logo({ size = 40, wordmark = false }) {
  return (
    <span className="logo">
      {wordmark && <span className="wordmark" style={{ fontSize: size * 1.1 }}>Enako</span>}
      <NoteMark size={size} />
    </span>
  );
}
