// Ring 3D: pointer tilt (spring), water-ripple wave through the strokes (WAAPI, compositor),
// entrance on view for the CTA ring, and a few idle ripples in the hero (attention loop:
// first after the entrance, then rarely, never while the user is interacting).
import { env, clamp } from '../lib/env.js';
import { stepSpring } from '../lib/spring.js';

const CONF = {
  hero: { maxX: 12, maxY: 18 },
  cta: { maxX: 9, maxY: 14 },
  steps: { maxX: 8, maxY: 12 },
};
const RATIO = 360 / 333; // ring height / width

export function initRing3D() {
  document.querySelectorAll('[data-ring3d]').forEach(setupRing3D);
}

/** Also used by method.js for the per-step marks it clones on phones. */
export function setupRing3D(ring) {
  const kind = ring.dataset.ring3d;
  const tilt = ring.querySelector('.ring3d__tilt');
  const caps = [...ring.querySelectorAll('.cap')].map((el) => ({
    el,
    body: el.querySelector('.cap__body'),
    x: parseFloat(el.style.getPropertyValue('--x')) / 100,
    y: (parseFloat(el.style.getPropertyValue('--y')) / 100) * RATIO,
  }));

  /** Ripple: each stroke lifts toward the viewer and settles, delayed by distance from (ox, oy). */
  ring.ripple = (ox = 0, oy = 0.55, amp = 30) => {
    if (env.reduce) return;
    for (const { body, x, y } of caps) {
      body.getAnimations().forEach((a) => a.id === 'ripple' && a.cancel());
      const dist = Math.hypot(x - ox, y - oy);
      const a = body.animate(
        [{ transform: 'translateZ(0px)' }, { transform: `translateZ(${amp}px)`, offset: 0.35 }, { transform: 'translateZ(0px)' }],
        { duration: 1300, delay: dist * 650, easing: 'cubic-bezier(0.37, 0, 0.63, 1)' },
      );
      a.id = 'ripple';
    }
  };

  const area = ring.closest('section') || ring;
  let lastInteraction = 0;

  // Entrance when scrolled into view (CTA). The hero enters at first paint via CSS.
  if (ring.dataset.enter === 'view') {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ring.classList.add('is-in');
        io.disconnect();
        setTimeout(() => ring.ripple(0.1, 0.6, 26), 1500);
      },
      { threshold: 0.25 },
    );
    io.observe(ring);
  }

  if (kind === 'hero') {
    // One ripple right after the entrance, then at most two more, far apart, only while visible and idle
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(ring);
    let runs = 0;
    const idle = () => {
      if (visible && Date.now() - lastInteraction > 4000 && !document.hidden) ring.ripple(0, 0.55, 30);
      if (++runs < 3) setTimeout(idle, 9000);
    };
    setTimeout(idle, 2400); // after the entrance: the dot lands ≈ 2.2s in (ring3d.css, --stagger 1.6)
  }

  if (env.reduce) return;

  // Tap / click on the ring sends a ripple out from that point
  ring.addEventListener('pointerdown', (e) => {
    const r = ring.getBoundingClientRect();
    ring.ripple((e.clientX - r.left) / r.width, ((e.clientY - r.top) / r.height) * RATIO, 34);
    lastInteraction = Date.now();
  });

  // Small per-step marks (phones) take the tap ripple but no pointer tilt
  if (!env.finePointer || kind === 'mark') return;

  // Pointer tilt on a spring (≈ duration 0.6, bounce 0.15): writes transform on one element only
  const conf = CONF[kind] || CONF.hero;
  const sx = { x: 0, v: 0 };
  const sy = { x: 0, v: 0 };
  let tx = 0;
  let ty = 0;
  let raf = 0;
  let last = 0;
  let visible = true;

  const tick = (t) => {
    const dt = Math.min((t - (last || t)) / 1000, 1 / 30);
    last = t;
    const a = stepSpring(sx, tx, dt, 110, 18);
    const b = stepSpring(sy, ty, dt, 110, 18);
    tilt.style.transform = `rotateX(${sx.x.toFixed(2)}deg) rotateY(${sy.x.toFixed(2)}deg)`;
    raf = (a || b) && visible ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const start = () => {
    if (!raf && visible) raf = requestAnimationFrame(tick);
  };

  area.addEventListener(
    'pointermove',
    (e) => {
      const r = ring.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
      ty = nx * conf.maxY; // pointer right → right side recedes: the ring turns toward the pointer
      tx = -ny * conf.maxX;
      lastInteraction = Date.now();
      start();
    },
    { passive: true },
  );
  area.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    start();
  });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    start();
  }).observe(area);
}
