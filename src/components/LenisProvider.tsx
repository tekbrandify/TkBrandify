import React, { createContext, useContext, useEffect, useState } from 'react';
import { getGsap, getLenisClass, getScrollTrigger } from '../utils/gsapGlobal';

export interface LenisInstance {
  start: () => void;
  stop: () => void;
  raf: (time: number) => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: {
      offset?: number;
      immediate?: boolean;
      duration?: number;
      easing?: (t: number) => number;
      force?: boolean;
    }
  ) => void;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off?: (event: string, callback: (...args: any[]) => void) => void;
  destroy: () => void;
}

const LenisContext = createContext<LenisInstance | null>(null);

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [lenisInstance, setLenisInstance] = useState<LenisInstance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setLenisInstance(null);
      return;
    }

    const LenisClass = getLenisClass();
    if (!LenisClass) {
      setLenisInstance(null);
      return;
    }

    const lenis: LenisInstance = new LenisClass({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    setLenisInstance(lenis);

    const gsap = getGsap();
    const ScrollTrigger = getScrollTrigger();

    const handleScroll = () => {
      ScrollTrigger?.update?.();
    };
    lenis.on('scroll', handleScroll);

    let rafId: number | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (gsap?.ticker) {
      tickerFn = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (time: number) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (tickerFn && gsap?.ticker) {
        gsap.ticker.remove(tickerFn);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  return <LenisContext.Provider value={lenisInstance}>{children}</LenisContext.Provider>;
}

export function useLenis(): LenisInstance | null {
  return useContext(LenisContext);
}
