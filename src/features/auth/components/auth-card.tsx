'use client';

import { motion, useReducedMotion } from 'motion/react';

/** The form card: rises in gently. */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border bg-card p-6 shadow-xl shadow-primary/5 sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
    >
      <div className="mb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-balance">
          {title}
        </h1>
        {subtitle && <div className="text-muted-foreground">{subtitle}</div>}
      </div>
      {children}
    </motion.div>
  );
}
