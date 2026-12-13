import { ReactNode } from 'react';
import {
  DrumKitArt,
  GuitarArt,
  MicArt,
  NotesArt,
  RobotArt,
  VinylArt,
} from './Illustrations';

interface FloaterProps {
  /** Position, size and tilt. The floater stays pinned here while the page scrolls. */
  className: string;
  label: string;
  /** Seconds; staggers the bobbing so the objects never move in unison. */
  delay?: number;
  children: ReactNode;
}

function Floater({ className, label, delay = 0, children }: FloaterProps) {
  return (
    <div className={`absolute ${className}`}>
      <div className="animate-bob" style={{ animationDelay: `${delay}s` }}>
        {children}
        <span className="kicker mt-1 hidden text-center !text-[8px] text-ink/45 min-[1400px]:block dark:text-paper/45">
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * Decorative stage props pinned behind every page. On wide screens they sit in
 * the side gutters at full strength; on narrow ones they only peek in from the
 * edges, faded, so they never compete with the content.
 */
export function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden text-ink opacity-40 min-[1400px]:opacity-100 dark:text-paper"
    >
      {/* Orbit rings */}
      <div className="absolute left-1/2 top-1/2 h-[70vh] w-[92vw] -translate-x-1/2 -translate-y-1/2 -rotate-[24deg] rounded-[50%] border border-ink/10 dark:border-paper/10" />
      <div className="absolute left-1/2 top-1/2 h-[96vh] w-[64vw] -translate-x-1/2 -translate-y-1/2 rotate-[28deg] rounded-[50%] border border-ink/[0.07] dark:border-paper/[0.07]" />

      <Floater
        label="Fig.01 · Usher"
        className="left-[-30px] top-[16%] w-[92px] min-[1400px]:left-[2%] min-[1400px]:w-[118px]"
      >
        <RobotArt className="w-full" />
      </Floater>

      <Floater
        label="Fig.02 · Lead"
        delay={1.2}
        className="right-[-22px] top-[13%] w-[66px] rotate-[14deg] min-[1400px]:right-[3%] min-[1400px]:w-[86px]"
      >
        <GuitarArt className="w-full" />
      </Floater>

      <Floater
        label="Fig.03 · Chorus"
        delay={0.6}
        className="left-[-8px] top-[52%] w-[42px] -rotate-12 min-[1400px]:left-[4.5%] min-[1400px]:w-[54px]"
      >
        <NotesArt className="w-full" />
      </Floater>

      <Floater
        label="Fig.04 · Side A"
        delay={2}
        className="right-[-30px] top-[50%] w-[72px] min-[1400px]:right-[2.5%] min-[1400px]:w-[86px]"
      >
        <VinylArt className="w-full" />
      </Floater>

      <Floater
        label="Fig.05 · Rhythm"
        delay={1.6}
        className="bottom-[4%] left-[-46px] w-[128px] min-[1400px]:left-[1%] min-[1400px]:w-[150px]"
      >
        <DrumKitArt className="w-full" />
      </Floater>

      <Floater
        label="Fig.06 · Vocals"
        delay={0.3}
        className="bottom-[5%] right-[-14px] w-[54px] -rotate-[14deg] min-[1400px]:right-[4.5%] min-[1400px]:w-[68px]"
      >
        <MicArt className="w-full" />
      </Floater>

      {/* Loose marks, as if jotted in the margins */}
      <span className="absolute left-[9%] top-[37%] font-mono text-2xl text-ink/30 dark:text-paper/30">
        +
      </span>
      <span className="absolute right-[11%] top-[34%] font-mono text-2xl text-coral/70">+</span>
      <span className="absolute bottom-[27%] left-[10%] font-mono text-xl text-coral/70">✦</span>
      <span className="absolute bottom-[30%] right-[9%] font-mono text-2xl text-ink/30 dark:text-paper/30">
        +
      </span>
    </div>
  );
}
