// Environment helpers + vendor globals (GSAP, Lenis are loaded as deferred classic scripts).
const mq = (query) => window.matchMedia(query);

export const env = {
  get reduce() {
    return mq('(prefers-reduced-motion: reduce)').matches;
  },
  get finePointer() {
    return mq('(hover: hover) and (pointer: fine)').matches;
  },
  get desktop() {
    return mq('(min-width: 1024px)').matches;
  },
};

export const { gsap, ScrollTrigger, SplitText, CustomEase, Lenis } = window;

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
