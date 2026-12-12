import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './scrollController';

gsap.registerPlugin(ScrollTrigger);

export function initScenes(): void {
  if (reducedMotion()) return;

  // Hero: slow optical push + content drift.
  gsap.to('.hero__media img', {
    scale: 1.09,
    yPercent: 3,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  gsap.to('.hero__content', {
    yPercent: -7,
    opacity: 0.35,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // Thermal: pinned exploded-view scrub.
  const coolingPin = document.querySelector<HTMLElement>('.cooling__pin');
  if (coolingPin) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '.cooling',
          start: 'top top',
          end: '+=150%',
          pin: coolingPin,
          scrub: 0.7,
          anticipatePin: 1,
        },
      })
      .fromTo(
        '.cooling__plate',
        { scale: 0.78, yPercent: 8 },
        { scale: 1.02, yPercent: 0, ease: 'none' },
        0,
      )
      .fromTo(
        '.cooling__copy',
        { yPercent: 10, opacity: 0.35 },
        { yPercent: -2, opacity: 1, ease: 'none' },
        0.15,
      )
      .fromTo(
        '[data-cool-label]',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.08, ease: 'none' },
        0.32,
      );
  }

  // Dual-layer type: both tracks drift in sync.
  gsap.fromTo(
    ['.dual-track--outline .dual-title', '.dual-track--solid .dual-title'],
    { xPercent: 5 },
    {
      xPercent: -5,
      ease: 'none',
      scrollTrigger: {
        trigger: '.dual-stage',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );

  // Gallery: pinned horizontal scrub on desktop, native scroll on mobile.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 960px)', () => {
    const track = document.querySelector<HTMLElement>('.gallery__track');
    const viewport = document.querySelector<HTMLElement>('.gallery__viewport');
    if (!track || !viewport) return;

    const distance = (): number => Math.max(0, track.scrollWidth - viewport.clientWidth);

    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: viewport,
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
  });

  // Ecosystem backdrop drift.
  gsap.fromTo(
    '.ecosystem__media img',
    { yPercent: -5, scale: 1.08 },
    {
      yPercent: 5,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: {
        trigger: '.ecosystem',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
}
