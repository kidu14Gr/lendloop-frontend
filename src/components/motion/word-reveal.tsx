'use client';

import { motion, useReducedMotion } from 'motion/react';

/**
 * Headline that rises in word by word. Words in `highlight` get the brand
 * gradient. Works for Amharic too (splits on spaces).
 */
export function WordReveal({
  text,
  highlight = [],
  className,
  delay = 0,
}: {
  text: string;
  highlight?: string[];
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
          <motion.span
            className={
              highlight.some((h) => word.includes(h))
                ? 'inline-block bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent'
                : 'inline-block'
            }
            initial={{ y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.8,
              delay: delay + i * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
