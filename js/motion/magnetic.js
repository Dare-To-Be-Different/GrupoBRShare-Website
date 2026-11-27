// Magnetic primary CTAs: a ≤ 6px pull toward the pointer on a spring (fine pointers only).
// Uses the independent `translate` property so :active { transform: scale(.97) } still composes.
import { env, clamp } from '../lib/env.js';
import { stepSpring } from '../lib/spring.js';

export function initMagnetic() {
  if (env.reduce || !env.finePointer) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const sx = { x: 0, v: 0 };
    const sy = { x: 0, v: 0 };
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let last = 0;

    const tick = (t) => {
      const dt = Math.min((t - (last || t)) / 1000, 1 / 30);
      last = t;
      const a = stepSpring(sx, tx, dt, 170, 20);
      const b = stepSpring(sy, ty, dt, 170, 20);
      el.style.translate = `${sx.x.toFixed(2)}px ${sy.x.toFixed(2)}px`;
      raf = a || b ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left - sx.x + r.width / 2;
      const cy = r.top - sy.x + r.height / 2;
      tx = clamp((e.clientX - cx) * 0.25, -6, 6);
      ty = clamp((e.clientY - cy) * 0.25, -6, 6);
      start();
    });
    el.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      start();
    });
  });
}
