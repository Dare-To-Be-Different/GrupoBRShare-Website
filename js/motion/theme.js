// Ink ↔ bone crossfade: the section crossing the viewport centre sets html[data-theme].
// body transitions background-color/color (600ms ease); muted text derives from currentColor.
export function initTheme() {
  const root = document.documentElement;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) root.dataset.theme = entry.target.dataset.theme;
      }
    },
    { rootMargin: '-49% 0px -50% 0px' },
  );
  document.querySelectorAll('[data-section][data-theme]').forEach((s) => io.observe(s));
}
