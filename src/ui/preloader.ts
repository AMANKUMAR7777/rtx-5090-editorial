import gsap from 'gsap';
import { reducedMotion } from '../motion/scrollController';

export function runPreloader(): Promise<void> {
  return new Promise((resolve) => {
    const preloader = document.getElementById('preloader');
    const countEl = document.getElementById('preloader-count');
    const barEl = document.getElementById('preloader-bar');

    if (!preloader || !countEl || !barEl) {
      resolve();
      return;
    }

    const reduced = reducedMotion();
    const state = { value: 0 };

    const render = (): void => {
      countEl.textContent = String(Math.floor(state.value)).padStart(3, '0');
      barEl.style.width = `${state.value}%`;
    };

    render();

    const boot = gsap.to(state, {
      value: 96,
      duration: reduced ? 0.2 : 1.6,
      ease: 'power1.inOut',
      onUpdate: render,
    });

    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const heroImg = document.querySelector<HTMLImageElement>('.hero__media img');
    const media =
      heroImg && typeof heroImg.decode === 'function'
        ? heroImg.decode().catch(() => undefined)
        : Promise.resolve();
    const minWait = new Promise<void>((done) => window.setTimeout(done, reduced ? 80 : 900));

    Promise.all([boot.then(), fonts, media, minWait]).then(() => {
      gsap.to(state, {
        value: 100,
        duration: reduced ? 0.05 : 0.32,
        ease: 'power1.out',
        onUpdate: render,
        onComplete: () => {
          const timeline = gsap.timeline({
            onComplete: () => {
              preloader.style.display = 'none';
              resolve();
            },
          });

          document.documentElement.classList.add('is-ready');

          timeline
            .to(
              '.preloader__center',
              { opacity: 0, y: -18, duration: reduced ? 0.01 : 0.4, ease: 'power2.in' },
              0,
            )
            .to(
              '.preloader__top, .preloader__bottom',
              { opacity: 0, duration: reduced ? 0.01 : 0.3 },
              0,
            )
            .to(
              preloader,
              {
                clipPath: 'inset(0 0 100% 0)',
                duration: reduced ? 0.01 : 0.9,
                ease: 'power4.inOut',
              },
              reduced ? 0 : 0.28,
            );
        },
      });
    });
  });
}
