// Smooth wheel scrolling (Lenis, desktop + fine pointer only), synced with GSAP's ticker,
// plus in-page anchor navigation that also moves focus to the target heading.
import { env, gsap, ScrollTrigger, Lenis } from '../lib/env.js';

export let lenis = null;

export function initScroll() {
  if (Lenis && gsap && !env.reduce && env.finePointer) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener('click', onAnchorClick);

  // First real scroll hides the hero scroll cue for good.
  const onFirstScroll = () => {
    if (window.scrollY < 24) return;
    document.documentElement.classList.add('has-scrolled');
    window.removeEventListener('scroll', onFirstScroll);
  };
  window.addEventListener('scroll', onFirstScroll, { passive: true });
}

function onAnchorClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest('a[href^="#"]');
  if (!link || link.hasAttribute('data-open-lead')) return;
  const hash = link.getAttribute('href');
  if (hash.length < 2) return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  e.preventDefault();
  scrollToTarget(target);
  history.pushState(null, '', hash);
}

export function scrollToTarget(target) {
  const toTop = target.id === 'inicio' || target.id === 'conteudo';
  if (lenis) {
    lenis.scrollTo(toTop ? 0 : target, { duration: 1.2, force: true });
  } else if (toTop) {
    window.scrollTo({ top: 0, behavior: env.reduce ? 'auto' : 'smooth' });
  } else {
    target.scrollIntoView({ behavior: env.reduce ? 'auto' : 'smooth' });
  }
  const focusEl = target.querySelector('[data-anchor-focus]');
  focusEl?.focus({ preventScroll: true });
}
