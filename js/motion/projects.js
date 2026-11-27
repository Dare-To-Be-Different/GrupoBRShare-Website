// Projects: desktop (fine pointer, motion OK) pins the section and scrubs the track horizontally,
// with a gentle parallax inside each image. Everywhere else: native horizontal scroll-snap.
import { gsap } from '../lib/env.js';

export function initProjects(mm) {
  const section = document.querySelector('[data-projects]');
  if (!section) return;
  const pin = section.querySelector('[data-projects-pin]');
  const viewport = section.querySelector('[data-projects-viewport]');
  const track = section.querySelector('[data-projects-track]');
  const bar = section.querySelector('[data-projects-progress]');

  // Native scroll progress (touch / reduced motion)
  viewport.addEventListener(
    'scroll',
    () => {
      if (section.classList.contains('is-pinned')) return;
      const max = viewport.scrollWidth - viewport.clientWidth;
      const p = max > 0 ? viewport.scrollLeft / max : 1;
      bar.style.transform = `scaleX(${0.08 + 0.92 * p})`;
    },
    { passive: true },
  );

  if (!gsap) return;
  mm.add('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-pinned');
    const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${0.08 + 0.92 * self.progress})`;
        },
      },
    });

    track.querySelectorAll('img').forEach((img) => {
      gsap.fromTo(
        img,
        { xPercent: -6 },
        {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.project-card'),
            containerAnimation: tween,
            start: 'left right',
            end: 'right left',
            scrub: true,
          },
        },
      );
    });

    return () => {
      section.classList.remove('is-pinned');
      bar.style.transform = '';
    };
  });
}
