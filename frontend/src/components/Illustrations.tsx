import { SVGProps } from 'react';

/**
 * Hand-drawn style line art: ink outlines (currentColor, so they flip with the
 * theme) over flat pastel fills from the palette.
 */
type ArtProps = { className?: string };

const line: SVGProps<SVGSVGElement> = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const CORAL = '#ff7049';
const SUN = '#f6d85d';
const IRIS = '#c7d1f7';
const MINT = '#b3e2dc';
const TEAL = '#78c9c4';
const BLUSH = '#f9c7d4';
const WHITE = '#fffefa';

/** The usher robot: blinks, and waves its raised arm. */
export function RobotArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 130 160" className={className} {...line}>
      <path d="M65 26V12" />
      <circle cx="65" cy="8" r="5" fill={CORAL} />
      <rect x="19" y="44" width="10" height="20" rx="4" fill={SUN} />
      <rect x="101" y="44" width="10" height="20" rx="4" fill={SUN} />
      <rect x="29" y="26" width="72" height="52" rx="14" fill={IRIS} />
      <g className="animate-blink" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx="50" cy="50" r="8" fill={WHITE} />
        <circle cx="80" cy="50" r="8" fill={WHITE} />
        <circle cx="51" cy="51" r="3" fill="currentColor" stroke="none" />
        <circle cx="81" cy="51" r="3" fill="currentColor" stroke="none" />
      </g>
      <path d="M52 66h26" />
      <path d="M58 63v6M65 63v6M72 63v6" strokeWidth="1.5" />
      <path d="M58 78v8M72 78v8" />
      <rect x="35" y="86" width="60" height="46" rx="12" fill={MINT} />
      <circle cx="65" cy="106" r="9" fill={CORAL} />
      <path d="M47 122h10M73 122h10" />
      <path d="M35 96c-12 2-18 10-18 22" />
      <circle cx="17" cy="122" r="5" fill={SUN} />
      <g className="animate-wave" style={{ transformOrigin: '95px 96px' }}>
        <path d="M95 96c12-2 18-12 18-24" />
        <circle cx="113" cy="68" r="5" fill={SUN} />
      </g>
      <path d="M52 132v14M78 132v14" />
      <rect x="42" y="146" width="20" height="9" rx="4.5" fill={CORAL} />
      <rect x="68" y="146" width="20" height="9" rx="4.5" fill={CORAL} />
    </svg>
  );
}

export function GuitarArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 180" className={className} {...line}>
      <path d="M41 4h18l1 20H40z" fill={SUN} />
      <path d="M35 10h5M35 18h5M60 10h5M60 18h5" />
      <rect x="45" y="24" width="10" height="76" fill={WHITE} />
      <path d="M45 38h10M45 52h10M45 66h10M45 80h10" strokeWidth="1.5" />
      <path
        d="M50 96c-18-2-32 8-31 24 1 9 7 12 6 20-2 16 10 30 25 30s27-14 25-30c-1-8 5-11 6-20 1-16-13-26-31-24Z"
        fill={CORAL}
      />
      <rect x="40" y="116" width="20" height="7" rx="2" fill={WHITE} />
      <rect x="40" y="130" width="20" height="7" rx="2" fill={WHITE} />
      <rect x="42" y="147" width="16" height="5" rx="2" fill={SUN} />
      <path d="M47 8v142M50 8v142M53 8v142" strokeWidth="1" />
      <circle cx="67" cy="152" r="3" fill={SUN} />
    </svg>
  );
}

export function DrumKitArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 170 140" className={className} {...line}>
      <path d="M22 132V40M148 132V46" />
      <path d="M14 132h16M140 132h16" />
      <ellipse cx="22" cy="38" rx="20" ry="5" fill={SUN} transform="rotate(-8 22 38)" />
      <ellipse cx="148" cy="44" rx="20" ry="5" fill={SUN} transform="rotate(8 148 44)" />
      <path d="M46 50v20a18 5 0 0 0 36 0V50" fill={MINT} />
      <ellipse cx="64" cy="50" rx="18" ry="5" fill={WHITE} />
      <path d="M90 50v20a18 5 0 0 0 36 0V50" fill={IRIS} />
      <ellipse cx="108" cy="50" rx="18" ry="5" fill={WHITE} />
      <circle cx="86" cy="98" r="34" fill={BLUSH} />
      <circle cx="86" cy="98" r="24" fill={WHITE} />
      <path
        d="M86 86l3.500 8 8.500.8-6.500 5.600 2 8.400-7.500-4.600-7.500 4.600 2-8.400-6.500-5.600 8.500-.8z"
        fill={CORAL}
        strokeWidth="2"
      />
      <path d="M58 118l-8 14M114 118l8 14" />
      <path d="M58 20l14 24M114 20l-14 24" />
    </svg>
  );
}

export function MicArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 90 160" className={className} {...line}>
      <circle cx="45" cy="34" r="26" fill={TEAL} />
      <path d="M21 26h48M19 34h52M21 42h48M37 10v48M45 8v52M53 10v48" strokeWidth="1.5" />
      <rect x="32" y="58" width="26" height="11" rx="4" fill={SUN} />
      <path d="M34 69h22l-4 62H38z" fill={IRIS} />
      <rect x="41.500" y="82" width="7" height="14" rx="3.500" fill={CORAL} />
      <path d="M45 131c0 14 14 8 20 16 3 4 3 7 3 10" />
    </svg>
  );
}

/** A record that actually spins. */
export function VinylArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} {...line}>
      <g className="animate-spin-slow" style={{ transformOrigin: '50px 50px' }}>
        <circle cx="50" cy="50" r="46" fill="#19191e" />
        <circle cx="50" cy="50" r="35" stroke="#f7f7f2" strokeWidth="1" opacity="0.35" />
        <circle cx="50" cy="50" r="26" stroke="#f7f7f2" strokeWidth="1" opacity="0.35" />
        <path d="M20 34a34 34 0 0 1 14-14" stroke="#f7f7f2" strokeWidth="2" opacity="0.6" />
        <circle cx="50" cy="50" r="16" fill={CORAL} />
        <path d="M50 38v7M40 50h5" strokeWidth="2" />
        <circle cx="50" cy="50" r="3" fill={WHITE} />
      </g>
    </svg>
  );
}

export function NotesArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 70 80" className={className} {...line}>
      <path d="M24 60V16l34-8v44" />
      <path d="M24 28l34-8" />
      <ellipse cx="15" cy="61" rx="10" ry="7.500" fill={CORAL} transform="rotate(-18 15 61)" />
      <ellipse cx="49" cy="53" rx="10" ry="7.500" fill={CORAL} transform="rotate(-18 49 53)" />
    </svg>
  );
}

export function TrophyArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 110 130" className={className} {...line}>
      <path d="M30 22H14c0 18 6 28 20 30M80 22h16c0 18-6 28-20 30" />
      <path d="M28 12h54v34c0 18-12 30-27 30S28 64 28 46z" fill={SUN} />
      <path
        d="M55 26l4 9 10 1-7.500 6.500 2.300 9.500L55 47l-8.800 5 2.300-9.500L41 36l10-1z"
        fill={WHITE}
        strokeWidth="2"
      />
      <rect x="49" y="76" width="12" height="18" fill={SUN} />
      <rect x="34" y="94" width="42" height="10" rx="3" fill={CORAL} />
      <rect x="26" y="104" width="58" height="14" rx="3" fill={IRIS} />
    </svg>
  );
}

/** Comedy and tragedy. */
export function MasksArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 140 120" className={className} {...line}>
      <g transform="rotate(-10 48 58)">
        <path d="M18 20h60v34c0 24-14 40-30 40S18 78 18 54z" fill={BLUSH} />
        <path d="M30 44c4-5 10-5 14 0M52 44c4-5 10-5 14 0" />
        <path d="M32 62c8 12 24 12 32 0z" fill={WHITE} />
      </g>
      <g transform="rotate(10 96 64)">
        <path d="M66 28h60v34c0 24-14 40-30 40S66 86 66 62z" fill={MINT} />
        <path d="M78 54c4 5 10 5 14 0M100 54c4 5 10 5 14 0" />
        <path d="M82 86c8-10 20-10 28 0" />
      </g>
    </svg>
  );
}

export function TicketArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 70" className={className} {...line}>
      <path d="M6 8h108v16a11 11 0 0 0 0 22v16H6V46a11 11 0 0 0 0-22z" fill={SUN} />
      <path d="M82 12v46" strokeDasharray="4 5" />
      <path d="M20 26h46M20 36h34M20 46h40" strokeWidth="2" />
      <path
        d="M98 27l2.500 5 5.500.6-4 3.800 1.200 5.600-5.200-2.800-5.200 2.800 1.200-5.600-4-3.800 5.500-.6z"
        fill={CORAL}
        strokeWidth="1.5"
      />
    </svg>
  );
}
