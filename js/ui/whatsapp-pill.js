// Floating WhatsApp pill: visible after the hero, hidden again while the contact section or footer is on screen.
export function initWhatsAppPill() {
  const pill = document.querySelector('[data-wa-pill]');
  const hero = document.getElementById('inicio');
  if (!pill || !hero) return;
  const enders = [document.getElementById('contato'), document.querySelector('.footer')].filter(Boolean);

  let heroVisible = true;
  const endVisible = new Set();
  const update = () => {
    const show = !heroVisible && endVisible.size === 0;
    pill.toggleAttribute('data-visible', show);
    pill.inert = !show;
  };

  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    update();
  }).observe(hero);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? endVisible.add(e.target) : endVisible.delete(e.target)));
    update();
  });
  enders.forEach((el) => io.observe(el));
}
