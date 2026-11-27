// Mobile menu: full-screen dialog revealed by a clip-path circle that grows from the toggle.
// No child stagger — the overlay carries its content (one entrance per container).
import { openDialog, closeDialog } from './dialogs.js';

export function initMobileMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const r = toggle.getBoundingClientRect();
    menu.style.setProperty('--mx', `${r.left + r.width / 2}px`);
    menu.style.setProperty('--my', `${r.top + r.height / 2}px`);
    openDialog(menu, toggle);
  });

  // Navigating closes the menu without returning focus to the toggle (focus goes to the section).
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) closeDialog(menu, { restoreFocus: false });
  });
}
