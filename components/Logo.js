
export default function Logo({ className="w-8 h-8" }){
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="SplashAction logo">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1d4ed8"/><stop offset="100%" stopColor="#38bdf8"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="12" fill="url(#g)"/>
      <path d="M18 28c0-6 6-10 14-10 8 0 14 4 14 10 0 6-5 8-10 9-6 1-8 2-8 5 0 3 3 5 8 5 4 0 7-1 10-3" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <path d="M42 44h8l-4 7z" fill="white"/>
    </svg>
  );
}
