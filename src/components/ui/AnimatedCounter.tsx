import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../hooks/useGsapReveal';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  scrollTrigger?: boolean;
  formatter?: (val: number) => string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 0.9,
  className = '',
  scrollTrigger = false,
  formatter,
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const currentRef = useRef<number>(0);
  const [display, setDisplay] = useState<string>(() =>
    formatter
      ? formatter(value)
      : `${prefix}${value.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}${suffix}`
  );

  useEffect(() => {
    const el = spanRef.current;
    if (!el || prefersReducedMotion()) {
      currentRef.current = value;
      setDisplay(
        formatter
          ? formatter(value)
          : `${prefix}${value.toLocaleString('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })}${suffix}`
      );
      return;
    }

    const startVal = currentRef.current;
    const obj = { val: startVal };

    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: value,
        duration,
        ease: 'power2.out',
        scrollTrigger: scrollTrigger
          ? {
              trigger: el,
              start: 'top 92%',
              once: true,
            }
          : undefined,
        onUpdate: () => {
          currentRef.current = obj.val;
          const rounded =
            decimals === 0 ? Math.round(obj.val) : Number(obj.val.toFixed(decimals));
          setDisplay(
            formatter
              ? formatter(rounded)
              : `${prefix}${rounded.toLocaleString('en-US', {
                  minimumFractionDigits: decimals,
                  maximumFractionDigits: decimals,
                })}${suffix}`
          );
        },
      });
    }, el);

    return () => ctx.revert();
  }, [value, prefix, suffix, decimals, duration, scrollTrigger, formatter]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
};
