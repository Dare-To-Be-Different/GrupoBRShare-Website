// Section titles: masked line rise (SplitText), staggered with shrinking gaps — a wave, not a metronome.
// The brand highlight chip sweeps in as the lines land ([data-hl-on] on the title → CSS transition).
// Reduced motion (or missing GSAP): opacity reveal, chips shown immediately.
import { env, gsap, SplitText } from '../lib/env.js';

export function initTitles() {
  const titles = document.querySelectorAll('[data-title-reveal]');
  if (env.reduce || !gsap || !SplitText) {
    titles.forEach((el) => {
      el.setAttribute('data-reveal', 'fade');
      el.setAttribute('data-hl-on', '');
    });
    return Promise.resolve();
  }

  return document.fonts.ready.then(() => {
    titles.forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit: (self) =>
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
            .from(self.lines, {
              yPercent: 110,
              duration: 0.9,
              ease: 'brOut',
              stagger: { amount: 0.24, ease: 'power2.out' },
            })
            // the chip is support: it starts while the lead (lines) is still settling
            .call(() => el.setAttribute('data-hl-on', ''), [], 0.42),
      });
    });
  });
}
