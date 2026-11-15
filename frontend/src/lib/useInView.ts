import { useEffect, useRef, useState } from 'react';

/** True while the element is on screen. Used to start looping animations and pause them off screen. */
export function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setInView(true);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** prefers-reduced-motion, read once. Animated pieces render their finished state when true. */
export const prefersStill = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `step` on a timer while `active`; the callback gets the elapsed tick count. */
export function useTicker(active: boolean, ms: number, step: (tick: number) => void) {
  const saved = useRef(step);
  saved.current = step;
  useEffect(() => {
    if (!active) return;
    let tick = 0;
    const id = window.setInterval(() => saved.current(++tick), ms);
    return () => window.clearInterval(id);
  }, [active, ms]);
}
