import { CSSProperties, ComponentType } from 'react';
import { GuitarArt, MasksArt, MicArt, TicketArt, TrophyArt } from '../components/Illustrations';

export interface CategoryTheme {
  /** Tailwind background class for the poster block. */
  block: string;
  /** Printed-poster texture layered over the block colour. */
  pattern: CSSProperties;
  Art: ComponentType<{ className?: string }>;
  /** Sizing and tilt for the art inside a card's poster header. */
  artClass: string;
}

const INK_LINE = 'rgba(25, 25, 30, 0.13)';

const THEMES: Record<string, CategoryTheme> = {
  concert: {
    block: 'bg-coral',
    pattern: {
      backgroundImage: `repeating-linear-gradient(135deg, ${INK_LINE} 0 2px, transparent 2px 12px)`,
    },
    Art: GuitarArt,
    artClass: 'h-32 -bottom-12 right-4 rotate-[24deg]',
  },
  conference: {
    block: 'bg-irissoft',
    pattern: {
      backgroundImage: `radial-gradient(${INK_LINE} 1.5px, transparent 1.5px)`,
      backgroundSize: '12px 12px',
    },
    Art: MicArt,
    artClass: 'h-28 -bottom-10 right-6 rotate-[18deg]',
  },
  sports: {
    block: 'bg-lime',
    pattern: {
      backgroundImage: `repeating-linear-gradient(90deg, ${INK_LINE} 0 2px, transparent 2px 18px)`,
    },
    Art: TrophyArt,
    artClass: 'h-24 -bottom-5 right-4 rotate-[8deg]',
  },
  theatre: {
    block: 'bg-blush',
    pattern: {
      backgroundImage: `repeating-radial-gradient(circle at 100% 0, ${INK_LINE} 0 2px, transparent 2px 14px)`,
    },
    Art: MasksArt,
    artClass: 'h-24 -bottom-5 right-2 rotate-[4deg]',
  },
};

const FALLBACK: CategoryTheme = {
  block: 'bg-sun',
  pattern: {
    backgroundImage: `repeating-linear-gradient(45deg, ${INK_LINE} 0 2px, transparent 2px 12px)`,
  },
  Art: TicketArt,
  artClass: 'h-16 -bottom-3 right-3 -rotate-[10deg]',
};

/** Poster styling for an event category; unknown categories get the generic ticket. */
export function getCategoryTheme(category: string): CategoryTheme {
  return THEMES[category.trim().toLowerCase()] ?? FALLBACK;
}
