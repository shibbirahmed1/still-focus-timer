"use client";

import type { Mode } from "@/types";

interface Props {
  remainingFraction: number;
  accent: string;
  mode: Mode;
  children: React.ReactNode;
}

const SIZE = 320;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TimerRing({ remainingFraction, accent, mode, children }: Props) {
  const clamped = Math.min(1, Math.max(0, remainingFraction));
  const dashoffset = CIRCUMFERENCE * (1 - clamped);
  const gradientId = `ring-gradient-${mode}`;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <div
        className="pointer-events-none absolute inset-6 rounded-full blur-2xl transition-colors duration-500"
        style={{ backgroundColor: accent, opacity: 0.12 }}
        aria-hidden
      />
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.7" />
            <stop offset="100%" stopColor={accent} stopOpacity="1" />
          </linearGradient>
        </defs>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashoffset}
          style={{ transition: "stroke-dashoffset 0.35s linear" }}
        />
      </svg>
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}
