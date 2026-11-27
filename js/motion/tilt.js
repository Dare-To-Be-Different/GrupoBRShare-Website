// 3D card tilt: the element turns slightly toward the pointer on a spring, with a soft glare.
// Fine pointers only; measured against the untransformed parent so the tilt never feeds back.
import { env } from '../lib/env.js';
import { stepSpring } from '../lib/spring.js';

export function initTilt() {
  if (env.reduce || !env.finePointer) return;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 4;
    const glare = el.querySelector('.tilt-glare');
    const ref = el.parentElement;
    const rx = { x: 0, v: 0 };
    const ry = { x: 0, v: 0 };
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let last = 0;

    const tick = (t) => {
      const dt = Math.min((t - (last || t)) / 1000, 1 / 30);
      last = t;
      const a = stepSpring(rx, tx, dt, 170, 22);
      const b = stepSpring(ry, ty, dt, 170, 22);
      el.style.transform =
        Math.abs(rx.x) + Math.abs(ry.x) < 0.01 && !tx && !ty
          ? ''
          : `perspective(1100px) rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg)`;
      raf = a || b ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener('pointermove', (e) => {
      const r = ref.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ty = nx * 2 * max;
      tx = -ny * 2 * max;
      if (glare) {
        glare.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
        glare.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
      }
      start();
    });
    el.addEventListener('pointerenter', () => glare && (glare.style.opacity = '1'));
    el.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      if (glare) glare.style.opacity = '0';
      start();
    });
  });
}
