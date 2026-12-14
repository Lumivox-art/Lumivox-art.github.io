import './SpeckuFloatingAssets.scss';

/** Decorative Canva-style props that float around Specku's hero splash. */
export function SpeckuFloatingAssets() {
  return (
    <div className="sp-float-layer" aria-hidden="true">
      <span className="sp-float sp-float--clock">
        <svg viewBox="0 0 48 48" width="44" height="44" role="presentation">
          <circle cx="24" cy="26" r="14" fill="#f5efe4" stroke="#2a1a12" strokeWidth="2" />
          <path
            d="M24 10v4M18 8l2 3.5M30 8l-2 3.5"
            stroke="#2a1a12"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M24 26l6-4" stroke="#2a1a12" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="26" r="1.5" fill="#2a1a12" />
        </svg>
      </span>
      <span className="sp-float sp-float--burst">
        <svg viewBox="0 0 72 72" width="58" height="58" role="presentation">
          <polygon
            points="36,4 44,24 64,24 48,38 54,58 36,46 18,58 24,38 8,24 28,24"
            fill="#ffffff"
            stroke="#2a1a12"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <span className="sp-float-burst-text">!!!</span>
      </span>
    </div>
  );
}