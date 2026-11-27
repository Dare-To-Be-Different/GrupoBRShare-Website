// Método: the step crossing the viewport centre sets the active step.
// Desktop (sticky ring beside the steps):
// - tubes (strokes) with data-step <= active fill with colour (CSS clip-path transitions, interruptible)
// - the ring turns a little further into place with every step (stage transform, CSS transition)
// - step 5: the dot falls like a droplet, splashes, and a ripple runs through the ring
// Phones (no sticky ring): each step's header carries its own copy of the ring, cloned here. It
// shows the earlier steps' colours from the start, and the step's own colour comes into focus
// (1s fade + 2px blur clearing, ring3d.css) once the step is reached (step 3 → blue and violet
// already there, magenta fades in).
import { env } from '../lib/env.js';
import { setupRing3D } from './ring3d.js';

const NAMES = ['O ciclo completo', 'Estratégia', 'Estruturação', 'Marketing', 'Vendas', 'Pós-vendas'];
// [rotateX, rotateY] per step: starts turned away, settles face-on when the cycle closes
const POSE = [
  [18, -28],
  [15, -22],
  [12, -16],
  [8, -10],
  [4, -5],
  [0, 0],
];
const LAND_MS = 500 + 560; // droplet delay + fall duration (see ring3d.css)
const phone = window.matchMedia('(max-width: 1023px)'); // same breakpoint as the layout switch in sections.css

const describe = (el) => ({
  el,
  caps: [...el.querySelectorAll('.cap')],
  dot: el.querySelector('[data-dot]'),
  splash: el.querySelector('.ring3d__splash'),
});

/** Clone the sticky ring into each step's [data-step-mark] slot. Returns step number → ring. */
function buildMarks(section, ring) {
  const marks = new Map();
  section.querySelectorAll('.step').forEach((step) => {
    const slot = step.querySelector('[data-step-mark]');
    if (!slot) return;
    const k = Number(step.dataset.stepBlock);
    const mark = ring.cloneNode(true);
    mark.className = 'ring3d ring3d--glass ring3d--mark';
    mark.dataset.ring3d = 'mark';
    mark.querySelector('.ring3d__stage').style.transform = '';
    mark.querySelector('.ring3d__tilt').style.transform = '';
    mark.querySelectorAll('[data-on]').forEach((el) => el.removeAttribute('data-on'));
    const m = describe(mark);
    m.own = m.caps.filter((el) => Number(el.dataset.step) === k);
    // earlier steps' colours are in place before the mark is first painted (no transition)
    m.caps.forEach((el) => el.toggleAttribute('data-past', Number(el.dataset.step) < k));
    slot.append(mark);
    setupRing3D(mark);
    marks.set(k, m);
  });
  return marks;
}

/** The droplet has landed: splash ring + a ripple out from the dot. */
function land({ el, dot, splash }) {
  splash?.animate(
    [
      { opacity: 0.9, transform: 'translate(-50%, -50%) scale(0.2)' },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(2.4)' },
    ],
    { duration: 900, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
  );
  if (dot && el.ripple) {
    const x = parseFloat(dot.style.getPropertyValue('--x')) / 100;
    const y = (parseFloat(dot.style.getPropertyValue('--y')) / 100) * (360 / 333);
    el.ripple(x, y, 28);
  }
}

export function initMethod() {
  const section = document.getElementById('metodo');
  if (!section) return;
  const ringEl = section.querySelector('.ring3d--steps');
  const main = ringEl ? describe(ringEl) : null;
  const stage = ringEl?.querySelector('.ring3d__stage');
  const marks = ringEl ? buildMarks(section, ringEl) : new Map();
  const blocks = section.querySelectorAll('[data-step-block]');
  const counter = section.querySelector('[data-step-counter]');
  const current = section.querySelector('[data-step-current]');
  let active = -1;
  let landTimer = 0;

  const setActive = (n) => {
    if (n === active) return;
    const prev = active;
    active = n;
    // sticky ring: every colour up to the active step
    main?.caps.forEach((el) => el.toggleAttribute('data-on', Number(el.dataset.step) <= n));
    // per-step marks: their own colour comes in when their step lights up
    marks.forEach((m, k) => m.own.forEach((el) => el.toggleAttribute('data-on', k <= n)));
    blocks.forEach((b) => {
      const k = Number(b.dataset.stepBlock);
      b.toggleAttribute('data-active', k === n && n > 0);
      b.toggleAttribute('data-done', k > 0 && k < n);
    });
    counter.textContent = `${String(n).padStart(2, '0')} / 05`;
    current.textContent = NAMES[n];
    if (stage && !env.reduce) stage.style.transform = `rotateX(${POSE[n][0]}deg) rotateY(${POSE[n][1]}deg)`;

    clearTimeout(landTimer);
    // the droplet belongs to the sticky ring; the phone marks fade their dot in like any stroke
    if (n === 5 && prev < 5 && !env.reduce && main && !phone.matches) {
      landTimer = setTimeout(() => land(main), LAND_MS);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.stepBlock));
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  blocks.forEach((b) => io.observe(b));
  setActive(0);
}
