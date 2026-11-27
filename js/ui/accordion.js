// Services accordion: one panel open at a time. Height via grid-template-rows 0fr → 1fr (240ms).
export function initAccordion() {
  document.querySelectorAll('[data-accordion]').forEach((list) => {
    const triggers = [...list.querySelectorAll('[data-accordion-trigger]')];
    const set = (btn, open) => {
      btn.setAttribute('aria-expanded', String(open));
      document.getElementById(btn.getAttribute('aria-controls'))?.toggleAttribute('data-open', open);
    };
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        triggers.forEach((other) => set(other, false));
        set(btn, willOpen);
      });
    });
  });
}
