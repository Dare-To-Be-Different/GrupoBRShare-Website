// Header: background after 40px, hides on scroll down (> 200px), shows on any scroll up.
// Also marks the nav link of the section crossing the viewport centre.
import { env } from '../lib/env.js';

export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    header.toggleAttribute('data-scrolled', y > 40);
    const dy = y - lastY;
    if (Math.abs(dy) < 6) return;
    const hide = dy > 0 && y > 200 && !env.reduce && !header.contains(document.activeElement);
    header.toggleAttribute('data-hidden', hide);
    lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  header.addEventListener('focusin', () => header.removeAttribute('data-hidden'));
  update();

  const links = [...header.querySelectorAll('[data-nav-link]')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-49% 0px -50% 0px' },
  );
  document.querySelectorAll('main > section').forEach((s) => io.observe(s));
}
