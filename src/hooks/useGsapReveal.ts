import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface RevealOptions {
  selector?: string;
  stagger?: number;
  y?: number;
  duration?: number;
  delay?: number;
  scrollTrigger?: boolean;
  start?: string;
  deps?: unknown[];
  disabled?: boolean;
}

/**
 * Reusable GSAP + ScrollTrigger reveal hook.
 * Safely scopes animations with gsap.context(), respects prefers-reduced-motion,
 * and cleans up ScrollTriggers automatically on unmount.
 */
export function useGsapReveal(
  containerRef: RefObject<HTMLElement | null>,
  options: RevealOptions = {}
) {
  const {
    selector = '[data-gsap-reveal]',
    stagger = 0.08,
    y = 22,
    duration = 0.65,
    delay = 0,
    scrollTrigger = true,
    start = 'top 88%',
    deps = [],
    disabled = false,
  } = options;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || disabled || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll(selector);
      if (!targets.length) return;

      if (scrollTrigger) {
        gsap.fromTo(
          targets,
          { opacity: 0, y },
          {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start,
              once: true,
            },
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { opacity: 0, y },
          {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, el);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selector, stagger, y, duration, delay, scrollTrigger, start, disabled, ...deps]);
}
