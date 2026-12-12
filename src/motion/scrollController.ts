import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function syncViewportVars(): void {
  const update = (): void => {
    const svh = document.documentElement.clientHeight * 0.01;
    const dvh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--svh', `${svh}px`);
    document.documentElement.style.setProperty('--dvh', `${dvh}px`);
  };

  update();
  window.addEventListener('resize', update, { passive: true });
}

export interface ScrollKit {
  lenis: Lenis;
}

export function initSmoothScroll(progressBar: HTMLElement | null): ScrollKit {
  const reduced = reducedMotion();

  const lenis = new Lenis({
    duration: reduced ? 0 : 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !reduced,
    syncTouch: false,
  });

  // Lock the page until the preloader has finished.
  lenis.stop();
  document.documentElement.classList.add('lenis-stopped');

  lenis.on('scroll', () => {
    ScrollTrigger.update();
    if (progressBar) {
      const progress = Math.min(1, Math.max(0, lenis.progress));
      progressBar.style.transform = `scaleY(${progress})`;
    }
  });

  const root = document.documentElement;
  const syncChrome = (): void => {
    root.classList.toggle('is-scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', syncChrome, { passive: true });
  syncChrome();

  const tick = (time: number): void => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return { lenis };
}

export function unlockScroll(lenis: Lenis): void {
  document.documentElement.classList.remove('lenis-stopped');
  lenis.start();
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
