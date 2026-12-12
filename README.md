# GeForce RTX 5090 — Editorial Concept

A darkroom cyber-editorial product story for the NVIDIA GeForce RTX 5090, built as a frontend study around the **Kinetic Editorial** design system.

**Live site:** https://amankumar7777.github.io/rtx-5090-editorial/

## What's inside

- Pinned thermal scrub sequence with exploded-view annotation
- Dual-layer type stage — outline type outside the frame, solid type clipped inside
- Pinned horizontal gallery with drag/scroll capture
- Scroll-driven performance charts, count-ups and word reveals
- Persistent four-corner chrome, custom cursor, fullscreen index and lightbox
- Responsive layout with reduced-motion support

## Stack

Vite 6, TypeScript, GSAP 3 + ScrollTrigger, Lenis, hand-written CSS. Product imagery is served from `public/img`.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Deploy

The production build is published to the `gh-pages` branch:

```bash
npm run deploy
```

GitHub Pages serves `https://amankumar7777.github.io/rtx-5090-editorial/`.

## Credits / disclaimer

Independent concept experience. NVIDIA, GeForce, GeForce RTX, Blackwell and DLSS are trademarks of NVIDIA Corporation. Product imagery © NVIDIA Corporation. This project is not affiliated with or endorsed by NVIDIA.

Design direction: Kinetic Editorial frontend skill. Build: 2026.
