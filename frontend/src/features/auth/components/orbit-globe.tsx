const RING = <><ellipse rx="46" ry="13" stroke="#5F7FB0" strokeWidth="2.4" /><ellipse className="opening-orbit" rx="46" ry="13" pathLength="100" stroke="#FFFFFF" strokeWidth="3.4" strokeDasharray="24 76" /></>;
/** Starting position of each meridian and its offset into the spin. */
const MERIDIANS = [[-0.55, 0], [0.02, -0.6], [0.55, -1.2], [0.98, -1.8]];

/** The spinner: a turning globe inside its orbit ring. */
export function OrbitGlobe() {
  return (
    <svg viewBox="-50 -40 100 80" fill="none" strokeLinecap="round" aria-hidden="true">
      <defs>
        <clipPath id="opening-globe"><path d="M-28.19 10.27A30 30 0 1 1 28.19 10.27A46 13 0 0 1 -28.19 10.27Z" /></clipPath>
        <clipPath id="opening-front"><rect x="-60" y="-0.4" width="120" height="60" /></clipPath>
        <clipPath id="opening-back"><path d="M-60 -60H60V0H31.5A31.5 31.5 0 0 0 -31.5 0H-60Z" /></clipPath>
      </defs>
      <g transform="rotate(-20)">
        <g clipPath="url(#opening-back)">{RING}</g>
        <g clipPath="url(#opening-globe)">
          <g transform="rotate(20)" stroke="#FFFFFF">
            <path d="M-30 0H30M-21 -21.4Q0 -7 21 -21.4" strokeWidth="1.1" />
            {MERIDIANS.map(([scale, delay]) => (
              <path key={scale} className="opening-meridian" style={{ transform: `scaleX(${scale})`, animationDelay: `${delay}s` }} d="M0 -30A30 30 0 0 1 0 30" />
            ))}
          </g>
        </g>
        <path d="M-28.19 10.27A30 30 0 1 1 28.19 10.27" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M-26.35 14.33A49 17 0 0 0 26.35 14.33A30 30 0 0 1 -26.35 14.33Z" fill="#FFFFFF" />
        <g clipPath="url(#opening-front)">{RING}</g>
      </g>
    </svg>
  );
}
