// Media window: a small rounded frame expands to full-bleed while the section is sticky (scrubbed).
import { gsap } from '../lib/env.js';

// "20+" counts up once when the copy appears (ease-out, ~1.4s). Static for reduced motion / no JS.
function countUp(el) {
  if (!el || el.dataset.counted) return;
  el.dataset.counted = '1';
  const to = Number(el.dataset.countTo);
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 1400);
    el.textContent = String(Math.round(to * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

export function initMediaWindow(mm) {
  const section = document.querySelector('[data-media-window]');
  if (!section) return;
  const frame = section.querySelector('[data-mw-frame]');
  const img = section.querySelector('[data-mw-img]');
  const copy = section.querySelector('[data-mw-copy]');
  const counter = section.querySelector('[data-count-to]');

  // Start shape matches the CSS initial state: landscape window on wide screens, wide card on phones
  mm.add(
    {
      wide: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      narrow: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
    },
    ({ conditions: c }) => {
      if (c.wide || c.narrow) build(c.wide ? 'inset(22% 28% 22% 28% round 24px)' : 'inset(26% 8% 26% 8% round 20px)');
    },
  );

  function build(from) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
    });
    tl.fromTo(
      frame,
      { clipPath: from },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 0.75 },
      0,
    )
      .fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo(copy, { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: 'none', duration: 0.25 }, 0.7)
      .call(() => countUp(counter), [], 0.72);
  }
}
