import type Lenis from 'lenis';
import gsap from 'gsap';

function splitChars(el: HTMLElement): void {
  const text = el.textContent ?? '';
  el.textContent = '';

  Array.from(text).forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.style.setProperty('--char-index', String(index));
    span.textContent = char === ' ' ? '\u00A0' : char;
    el.appendChild(span);
  });
}

export function initCharLinks(): void {
  document.querySelectorAll<HTMLElement>('[data-chars]').forEach(splitChars);
}

export function initCursor(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cursor = document.getElementById('cursor');
  const label = document.getElementById('cursor-label');
  if (!cursor || !label) return;

  const xTo = gsap.quickTo(cursor, 'left', { duration: 0.22, ease: 'power3.out' });
  const yTo = gsap.quickTo(cursor, 'top', { duration: 0.22, ease: 'power3.out' });

  let visible = false;

  window.addEventListener(
    'pointermove',
    (event: PointerEvent) => {
      xTo(event.clientX);
      yTo(event.clientY);

      if (!visible) {
        visible = true;
        cursor.classList.add('is-visible');
      }
    },
    { passive: true },
  );

  document.addEventListener(
    'pointerover',
    (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      if (target) {
        label.textContent = target.dataset.cursor ?? '';
        cursor.classList.add('is-active');
      } else {
        cursor.classList.remove('is-active');
      }
    },
    { passive: true },
  );

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
    visible = false;
  });
}

export function initMenu(lenis: Lenis): void {
  const menu = document.getElementById('menu');
  const openBtn = document.getElementById('menu-open');
  const closeBtn = document.getElementById('menu-close');
  if (!menu || !openBtn || !closeBtn) return;

  let open = false;
  let lastFocused: HTMLElement | null = null;

  const openMenu = (): void => {
    if (open) return;
    open = true;
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menu.inert = false;
    openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open');
    lenis.stop();

    gsap.killTweensOf([menu, '.menu__link', '.menu__aside']);
    gsap.fromTo(
      menu,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: 'power4.inOut' },
    );
    gsap.fromTo(
      '.menu__link',
      { yPercent: 115, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.055,
        delay: 0.28,
        ease: 'power3.out',
      },
    );
    gsap.fromTo(
      '.menu__aside',
      { opacity: 0, scale: 1.03 },
      { opacity: 1, scale: 1, duration: 1.1, delay: 0.32, ease: 'power2.out' },
    );

    window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 520);
  };

  const closeMenu = (after?: () => void): void => {
    if (!open) {
      after?.();
      return;
    }
    open = false;
    openBtn.setAttribute('aria-expanded', 'false');

    gsap.killTweensOf([menu, '.menu__link', '.menu__aside']);
    gsap.to('.menu__link', {
      yPercent: -115,
      opacity: 0,
      duration: 0.4,
      stagger: 0.028,
      ease: 'power2.in',
    });

    gsap.to(menu, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 0.65,
      ease: 'power4.inOut',
      delay: 0.18,
      onComplete: () => {
        menu.classList.remove('is-open');
        menu.setAttribute('aria-hidden', 'true');
        menu.inert = true;
        document.documentElement.classList.remove('menu-open');
        lenis.start();
        lastFocused?.focus({ preventScroll: true });
        after?.();
      },
    });
  };

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', () => closeMenu());

  menu.querySelectorAll<HTMLAnchorElement>('.menu__link').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const href = link.getAttribute('href');
      if (!href) return;
      closeMenu(() => {
        lenis.scrollTo(href, { duration: 1.3, offset: 0 });
      });
    });
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) closeMenu();
  });
}

export function initLightbox(lenis: Lenis): void {
  const lightbox = document.getElementById('lightbox');
  const image = document.getElementById('lightbox-img') as HTMLImageElement | null;
  const caption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  if (!lightbox || !image || !caption || !closeBtn) return;

  let isOpen = false;

  const openLightbox = (src: string, text: string): void => {
    image.src = src;
    image.alt = text;
    caption.textContent = text;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lenis.stop();
    isOpen = true;
    window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 120);
  };

  const closeLightbox = (): void => {
    if (!isOpen) return;
    isOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lenis.start();
    window.setTimeout(() => {
      image.src = '';
    }, 420);
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const trigger = target?.closest<HTMLElement>('[data-lightbox]');
    if (trigger) {
      event.preventDefault();
      openLightbox(
        trigger.dataset.lightbox ?? '',
        trigger.dataset.lightboxCaption ?? '',
      );
    }
  });

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) closeLightbox();
  });
}
