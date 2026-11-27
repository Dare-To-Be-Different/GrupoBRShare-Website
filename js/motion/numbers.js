// Outlined numerals ([data-fill-num]) fill with their card colour when they come into view.
export function initNumbers() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute('data-on', '');
        io.unobserve(e.target);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('[data-fill-num]').forEach((el) => io.observe(el));
}
