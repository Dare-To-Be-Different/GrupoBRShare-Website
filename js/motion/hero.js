// Hero exit: the ring drifts down and fades as the hero scrolls away (text is never parallaxed).
// Touch screens (no pointer tilt): the 3D rings tip with scroll instead, so the depth still reads.
import { gsap } from '../lib/env.js';

export function initHeroExit(mm) {
  const ring = document.querySelector('[data-hero-ring]');
  if (!ring) return;
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.to(ring, {
      yPercent: 15,
      opacity: 0.35,
      ease: 'none',
      scrollTrigger: { trigger: ring.closest('section'), start: 'top top', end: 'bottom top', scrub: true },
    });
  });

  mm.add('(hover: none), (pointer: coarse)', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heroTilt = ring.querySelector('.ring3d__tilt');
    if (heroTilt) {
      gsap.to(heroTilt, {
        rotateX: 26,
        rotateY: 10,
        ease: 'none',
        scrollTrigger: { trigger: ring.closest('section'), start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    const ctaTilt = document.querySelector('.ring3d--cta .ring3d__tilt');
    if (ctaTilt) {
      gsap.fromTo(
        ctaTilt,
        { rotateY: -22, rotateX: 12 },
        { rotateY: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: ctaTilt.closest('section'), start: 'top bottom', end: 'center center', scrub: true } },
      );
    }
  });
}
