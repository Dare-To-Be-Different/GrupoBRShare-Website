// Manifesto: words go from 14% to full opacity as the reader scrolls (scrubbed);
// each highlighted word gets its colour chip once the reading reaches it (and loses it scrolling back).
import { env, gsap, ScrollTrigger, SplitText } from '../lib/env.js';

export function initManifesto() {
  const el = document.querySelector('[data-manifesto]');
  if (!el) return Promise.resolve();
  const chips = () => el.querySelectorAll('.hl');

  if (env.reduce || !gsap || !SplitText) {
    chips().forEach((c) => c.setAttribute('data-hl-on', ''));
    return Promise.resolve();
  }

  return document.fonts.ready.then(() => {
    const split = SplitText.create(el, { type: 'words', wordsClass: 'mw' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 52%', scrub: true },
      },
    );
    chips().forEach((chip) => {
      ScrollTrigger.create({
        trigger: chip,
        start: 'top 62%',
        onEnter: () => chip.setAttribute('data-hl-on', ''),
        onLeaveBack: () => chip.removeAttribute('data-hl-on'),
      });
    });
  });
}
