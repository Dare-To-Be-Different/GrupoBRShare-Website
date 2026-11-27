// Native <dialog> helpers: open/close with focus return, backdrop click, Lenis pause.
import { lenis } from '../motion/scroll.js';

export function openDialog(dialog, trigger = document.activeElement) {
  if (dialog.open) return;
  dialog._trigger = trigger;
  dialog._restoreFocus = true;
  dialog.showModal();
  lenis?.stop();
}

export function closeDialog(dialog, { restoreFocus = true } = {}) {
  if (!dialog.open) return;
  dialog._restoreFocus = restoreFocus;
  dialog.close();
}

export function initDialogs() {
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) lenis?.start();
      if (dialog._restoreFocus !== false) dialog._trigger?.focus?.({ preventScroll: true });
    });
    // Clicks on ::backdrop target the dialog element itself
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog(dialog);
    });
    dialog.querySelectorAll('[data-dialog-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(dialog));
    });
  });
}
