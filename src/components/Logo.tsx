export default function Logo() {
  return (
    <span className="logo">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="gp-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff4d6d" />
            <stop offset="1" stopColor="#ff8a3d" />
          </linearGradient>
        </defs>
        <path
          d="M4 9a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v3.5a3.5 3.5 0 0 0 0 7V23a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-3.5a3.5 3.5 0 0 0 0-7z"
          fill="url(#gp-logo)"
        />
        <path d="M13 11.5v9l7-4.5z" fill="#fff" />
      </svg>
      <span className="logo-text">Gig<span>Pass</span></span>
    </span>
  );
}
