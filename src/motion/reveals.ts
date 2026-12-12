import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './scrollController';

gsap.registerPlugin(ScrollTrigger);

function splitWords(el: HTMLElement): void {
  const text = (el.textContent ?? '').trim();
  if (!text) return;

  const words = text.split(/\s+/);
  el.textContent = '';

  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.style.transitionDelay = `${Math.min(index * 35, 420)}ms`;
    span.textContent = word;
    el.appendChild(span);
    if (index < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
}

function formatCount(value: number, decimals: number, suffix: string): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
  return `${formatted}${suffix}`;
}

export function initReveals(): void {
  const reduced = reducedMotion();
  const blurEls = Array.from(document.querySelectorAll<HTMLElement>('[data-blur]'));
  const clipEls = Array.from(document.querySelectorAll<HTMLElement>('[data-clip]'));
  const countEls = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
  const barEls = Array.from(document.querySelectorAll<HTMLElement>('[data-bar]'));

  blurEls.forEach(splitWords);

  const registerCounts = (instant: boolean): void => {
    countEls.forEach((el) => {
      const target = Number.parseFloat(el.dataset.count ?? '0');
      const decimals = Number.parseInt(el.dataset.decimals ?? '0', 10);
      const suffix = el.dataset.suffix ?? '';
      const set = (value: number): void => {
        el.textContent = formatCount(value, decimals, suffix);
      };

      if (instant) {
        set(target);
        return;
      }

      set(0);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 92%',
        once: true,
        onEnter: () => {
          const proxy = { value: 0 };
          gsap.to(proxy, {
            value: target,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => set(proxy.value),
          });
        },
      });
    });
  };

  const registerBars = (instant: boolean): void => {
    barEls.forEach((bar) => {
      const value = Number.parseFloat(bar.dataset.bar ?? '0');

      if (instant) {
        bar.style.width = `${value}%`;
        return;
      }

      gsap.set(bar, { width: '0%' });
      ScrollTrigger.create({
        trigger: bar,
        start: 'top 92%',
        once: true,
        onEnter: () => {
          gsap.to(bar, { width: `${value}%`, duration: 1.5, ease: 'power3.out' });
        },
      });
    });
  };

  if (reduced) {
    blurEls.forEach((el) => el.classList.add('is-revealed'));
    clipEls.forEach((el) => el.classList.add('is-revealed'));
    registerCounts(true);
    registerBars(true);
    return;
  }

  ScrollTrigger.batch(blurEls, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      batch.forEach((el) => el.classList.add('is-revealed'));
    },
  });

  clipEls.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 86%',
      once: true,
      onEnter: () => el.classList.add('is-revealed'),
    });
  });

  registerCounts(false);
  registerBars(false);
}
