// Reveal once when an element enters the viewport: sets [data-visible]; CSS does the motion.
// [data-reveal-group] reveals all its [data-reveal] children together with shrinking delays.
export function initReveal() {
  const show = (el) => el.setAttribute('data-visible', '');

  const groups = document.querySelectorAll('[data-reveal-group]');
  groups.forEach((group) => {
    const cap = Number(group.dataset.revealGroup) || 240;
    group.querySelectorAll(':scope > [data-reveal]').forEach((el, i) => {
      el.style.setProperty('--delay', `${Math.round(cap * (1 - 0.8 ** i))}ms`);
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        if (el.hasAttribute('data-reveal-group')) {
          el.querySelectorAll(':scope > [data-reveal]').forEach(show);
        } else {
          show(el);
        }
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );

  groups.forEach((g) => io.observe(g));
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (!el.parentElement.closest('[data-reveal-group]')) io.observe(el);
  });
}
