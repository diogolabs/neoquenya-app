export default function BrandLogo({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="brand-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3c351e" />
          <stop offset="100%" stopColor="#172c21" />
        </linearGradient>
        <linearGradient id="brand-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="50%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#d4af37" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="120"
        height="120"
        rx="26"
        fill="url(#brand-bg)"
        stroke="#d4af37"
        strokeWidth="3.5"
      />
      <path
        d="M64 24 L72 56 L104 64 L72 72 L64 104 L56 72 L24 64 L56 56 Z"
        fill="none"
        stroke="url(#brand-gold)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M64 38 L68 60 L90 64 L68 68 L64 90 L60 68 L38 64 L60 60 Z"
        fill="url(#brand-gold)"
        opacity="0.3"
      />
      <path d="M36 30 L38 35 L43 37 L38 39 L36 44 L34 39 L29 37 L34 35 Z" fill="#fef3c7" />
      <path d="M92 30 L94 35 L99 37 L94 39 L92 44 L90 39 L85 37 L90 35 Z" fill="#fef3c7" />
      <path d="M36 84 L38 89 L43 91 L38 93 L36 98 L34 93 L29 91 L34 89 Z" fill="#fef3c7" />
      <path d="M92 84 L94 89 L99 91 L94 93 L92 98 L90 93 L85 91 L90 89 Z" fill="#fef3c7" />
    </svg>
  );
}
