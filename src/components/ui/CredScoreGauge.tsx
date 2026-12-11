import React from 'react';
import { motion } from 'framer-motion';
import { ReadinessStatus } from '../../types';
import { getCredTierStyles } from '../../utils/format';
import { AnimatedCounter } from './AnimatedCounter';

interface CredScoreGaugeProps {
  score: number;
  tier: ReadinessStatus;
  size?: number;
  strokeWidth?: number;
  showTierBadge?: boolean;
}

export const CredScoreGauge: React.FC<CredScoreGaugeProps> = ({
  score,
  tier,
  size = 188,
  strokeWidth = 11,
  showTierBadge = true,
}) => {
  const clamped = Math.max(300, Math.min(900, score));
  const pct = (clamped - 300) / 600; // 0..1 across 300..900 scale
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);
  const tierStyles = getCredTierStyles(tier);

  const ringColor =
    clamped >= 780
      ? '#20B99A'
      : clamped >= 690
        ? '#C4A362'
        : clamped >= 580
          ? '#334155'
          : '#DC2626';

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-label={`Cred Score ${clamped} out of 900`}
        >
          {/* Subtle architectural outer hairline ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius + strokeWidth * 0.65}
            fill="none"
            stroke="#ECEAE2"
            strokeWidth={1}
          />
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F2F0E8"
            strokeWidth={strokeWidth}
          />
          {/* Animated Progress Arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8794A6]">
            Cred Score
          </span>
          <AnimatedCounter
            value={clamped}
            className="font-mono text-4xl font-semibold tracking-tight text-[#0B172A]"
          />
          <span className="mt-0.5 font-mono text-xs text-[#8794A6]">of 900</span>
        </div>
      </div>

      {showTierBadge && (
        <div
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${tierStyles.bg} ${tierStyles.text} ${tierStyles.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${tierStyles.dot}`} />
          {tier}
        </div>
      )}
    </div>
  );
};
