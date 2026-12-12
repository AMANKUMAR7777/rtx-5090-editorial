import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmoothScroll, syncViewportVars, unlockScroll } from './motion/scrollController';
import { initReveals } from './motion/reveals';
import { initScenes } from './motion/scenes';
import { initCharLinks, initCursor, initLightbox, initMenu } from './ui/interactions';
import { runPreloader } from './ui/preloader';
import { mountVectorGrid } from './webgl/vectorGrid';

gsap.registerPlugin(ScrollTrigger);

async function boot(): Promise<void> {
  syncViewportVars();

  const progressBar = document.getElementById('scroll-progress');
  const { lenis } = initSmoothScroll(progressBar);

  initCharLinks();
  initCursor();
  initMenu(lenis);
  initLightbox(lenis);
  initReveals();
  initScenes();

  const heroCanvas = document.getElementById('hero-grid');
  if (heroCanvas instanceof HTMLCanvasElement) {
    mountVectorGrid(heroCanvas, 'rgba(118, 185, 0, 0.13)', 74);
  }

  // Recalculate triggers once media settles.
  document.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    }
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());

  await runPreloader();
  unlockScroll(lenis);
}

void boot();
