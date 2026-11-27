// Minimal damped spring integrator (semi-implicit Euler), mass = 1.
// { stiffness: 110, damping: 18 } ≈ Motion's { duration: 0.6, bounce: 0.15 }.
export function stepSpring(state, target, dt, stiffness, damping) {
  const accel = -stiffness * (state.x - target) - damping * state.v;
  state.v += accel * dt;
  state.x += state.v * dt;
  return Math.abs(state.v) > 0.01 || Math.abs(state.x - target) > 0.01;
}
