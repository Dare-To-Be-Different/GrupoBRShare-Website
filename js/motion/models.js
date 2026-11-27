// Stacking model cards: as card i+1 slides up to its sticky top, card i scales to 0.94 and dims.
import { gsap } from '../lib/env.js';

export function initModels(mm) {
  const cards = gsap.utils.toArray('[data-model-card]');
  if (cards.length < 2) return;

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const shade = card.querySelector('.model-card__shade');
      gsap
        .timeline({
          scrollTrigger: {
            trigger: next,
            start: 'top bottom',
            end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(card, { scale: 0.94, ease: 'none' }, 0)
        .to(shade, { opacity: 0.55, ease: 'none' }, 0);
    });
  });
}
