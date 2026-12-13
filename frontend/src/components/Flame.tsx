import { CSSProperties } from 'react';

interface FlameProps {
  className?: string;
  /** Seconds per flicker cycle; vary it so neighbouring flames never move in step. */
  speed?: number;
  delay?: number;
  style?: CSSProperties;
}

/** A single burning flame: an outer tongue that dances and two inner cores that flicker faster. */
export function Flame({ className = '', speed, delay, style }: FlameProps) {
  const vars = {
    ...(speed !== undefined ? { '--flame-speed': `${speed}s` } : {}),
    ...(delay !== undefined ? { '--flame-delay': `${delay}s` } : {}),
    ...style,
  } as CSSProperties;

  return (
    <svg viewBox="0 0 24 32" aria-hidden="true" className={`flame ${className}`} style={vars}>
      <path
        d="M12 0C13 6 20 10 20 19c0 7-4 13-8 13S4 26 4 19c0-5 3-7 4-11 1 3 2 4 3 4 0-4-1-8 1-12Z"
        fill="#ff5a1f"
      />
      <path
        className="flame-core"
        d="M12 12c1 4 5 6 5 11 0 4-2 8-5 8s-5-4-5-8c0-3 3-5 5-11Z"
        fill="#ffb300"
      />
      <path
        className="flame-core"
        d="M12 20c.6 2 2.5 3 2.5 5.500 0 2.200-1.100 4.500-2.500 4.500s-2.500-2.300-2.500-4.500c0-1.600 1.500-2.600 2.500-5.500Z"
        fill="#fff3b0"
      />
    </svg>
  );
}

// Sizes, speeds and delays are deliberately uneven so the fire never looks looped.
const TOP_FLAMES = [
  { w: 16, h: 24, speed: 0.8, delay: 0 },
  { w: 22, h: 36, speed: 1.0, delay: 0.3 },
  { w: 14, h: 20, speed: 0.7, delay: 0.15 },
  { w: 24, h: 40, speed: 1.1, delay: 0.5 },
  { w: 16, h: 26, speed: 0.75, delay: 0.1 },
  { w: 20, h: 34, speed: 0.95, delay: 0.4 },
  { w: 14, h: 22, speed: 0.85, delay: 0.25 },
  { w: 22, h: 38, speed: 1.05, delay: 0.6 },
  { w: 16, h: 24, speed: 0.8, delay: 0.2 },
];

const SIDE_FLAMES = [
  { top: '18%', w: 14, h: 22, speed: 0.9, delay: 0.2 },
  { top: '46%', w: 18, h: 28, speed: 1.0, delay: 0.5 },
  { top: '74%', w: 14, h: 22, speed: 0.8, delay: 0.1 },
];

const EMBERS = [
  { left: '12%', x: -10, speed: 2.2, delay: 0 },
  { left: '34%', x: 12, speed: 2.8, delay: 0.9 },
  { left: '55%', x: -6, speed: 2.0, delay: 0.4 },
  { left: '72%', x: 14, speed: 2.6, delay: 1.4 },
  { left: '90%', x: -12, speed: 2.4, delay: 0.7 },
];

/**
 * Sets a card alight from its borders. Render it as the first child of a
 * `relative isolate` box; it sits behind the card face, so only the fire that
 * escapes past the edges shows.
 */
export function FireFx() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="fire-glow" />
      <div className="fire-ring" />

      {/* Flames rising off the top edge */}
      <div className="absolute inset-x-2 bottom-[calc(100%-8px)] flex origin-bottom items-end justify-between transition-transform duration-300 group-hover:scale-y-125">
        {TOP_FLAMES.map((f, i) => (
          <Flame key={i} speed={f.speed} delay={f.delay} style={{ width: f.w, height: f.h }} />
        ))}
      </div>

      {/* Smaller flames licking up both sides */}
      {SIDE_FLAMES.map((f, i) => (
        <span
          key={`l${i}`}
          className="absolute right-[calc(100%-7px)] -rotate-[28deg]"
          style={{ top: f.top }}
        >
          <Flame speed={f.speed} delay={f.delay} style={{ width: f.w, height: f.h }} />
        </span>
      ))}
      {SIDE_FLAMES.map((f, i) => (
        <span
          key={`r${i}`}
          className="absolute left-[calc(100%-7px)] rotate-[28deg]"
          style={{ top: f.top }}
        >
          <Flame speed={f.speed} delay={f.delay + 0.3} style={{ width: f.w, height: f.h }} />
        </span>
      ))}

      {/* Embers drifting up from the top edge */}
      {EMBERS.map((e, i) => (
        <span
          key={i}
          className="ember bottom-full"
          style={
            {
              left: e.left,
              '--ember-x': `${e.x}px`,
              '--ember-speed': `${e.speed}s`,
              '--ember-delay': `${e.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
