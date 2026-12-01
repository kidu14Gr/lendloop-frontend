'use client';

import {
  Baby,
  Bike,
  Camera,
  Coffee,
  CookingPot,
  Drill,
  Projector,
  Shovel,
  Sofa,
  Tent,
  type LucideIcon,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

type ItemKey =
  | 'drill'
  | 'tent'
  | 'pot'
  | 'coffee'
  | 'chairs'
  | 'bike'
  | 'camera'
  | 'shovel'
  | 'projector'
  | 'baby';

const OUTER: [ItemKey, LucideIcon][] = [
  ['drill', Drill],
  ['tent', Tent],
  ['pot', CookingPot],
  ['bike', Bike],
  ['projector', Projector],
  ['chairs', Sofa],
];
const INNER: [ItemKey, LucideIcon][] = [
  ['coffee', Coffee],
  ['camera', Camera],
  ['shovel', Shovel],
  ['baby', Baby],
];

/** Positions n chips evenly on a circle of `radius`% around the center. */
function place(index: number, count: number, radius: number, phase = 0) {
  const angle = (index / count) * Math.PI * 2 + phase;
  return {
    left: `${50 + radius * Math.cos(angle)}%`,
    top: `${50 + radius * Math.sin(angle)}%`,
  };
}

function Ring({
  items,
  radius,
  duration,
  reverse,
  phase,
}: {
  items: [ItemKey, LucideIcon][];
  radius: number;
  duration: number;
  reverse?: boolean;
  phase?: number;
}) {
  const t = useTranslations('landing.items');
  const spin = {
    animationDuration: `${duration}s`,
    animationDirection: reverse ? 'reverse' : 'normal',
  } as const;
  // Chips counter-rotate so their labels stay upright.
  const counter = {
    animationDuration: `${duration}s`,
    animationDirection: reverse ? 'normal' : 'reverse',
  } as const;
  return (
    <div
      className="absolute inset-0 animate-orbit motion-reduce:animate-none"
      style={spin}
    >
      {items.map(([key, Icon], i) => (
        <div
          key={key}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={place(i, items.length, radius, phase)}
        >
          <div
            className="animate-orbit motion-reduce:animate-none"
            style={counter}
          >
            <div className="flex items-center gap-2 rounded-full border bg-card/85 px-2.5 py-2 text-sm font-medium shadow-lg shadow-primary/5 backdrop-blur-md sm:px-3.5">
              <span className="grid size-7 place-items-center rounded-full bg-primary/12 text-primary">
                <Icon className="size-4" />
              </span>
              <span className="hidden pr-1 whitespace-nowrap sm:inline">
                {t(key)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Hero visual: everyday things neighbors lend, orbiting the LendLoop loops.
 * Drifts with scroll (parallax); stays still with reduced motion.
 */
export function Orbit({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -60]);
  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [-6, 6],
  );

  return (
    <motion.div
      ref={ref}
      style={{ y, rotate }}
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[21rem] sm:max-w-[28rem] lg:max-w-[32rem]',
        className,
      )}
    >
      {/* Rings */}
      <div className="absolute inset-[4%] rounded-full border border-dashed border-primary/25" />
      <div className="absolute inset-[22%] rounded-full border border-dashed border-accent/30" />
      <div className="absolute inset-[38%] rounded-full bg-gradient-to-br from-primary/25 to-accent/20 blur-2xl" />

      {/* Center: the two loops */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="animate-float motion-reduce:animate-none">
          <svg
            viewBox="0 0 120 80"
            className="w-28 drop-shadow-xl sm:w-36"
            aria-hidden
          >
            <circle
              cx="44"
              cy="40"
              r="28"
              fill="none"
              strokeWidth="9"
              className="stroke-primary"
            />
            <circle
              cx="76"
              cy="40"
              r="28"
              fill="none"
              strokeWidth="9"
              className="stroke-accent"
              strokeDasharray="120 56"
            />
          </svg>
        </div>
      </div>

      <Ring items={OUTER} radius={46} duration={70} />
      <Ring
        items={INNER}
        radius={28}
        duration={50}
        reverse
        phase={Math.PI / 4}
      />
    </motion.div>
  );
}
