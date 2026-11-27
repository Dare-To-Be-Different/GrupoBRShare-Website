// Analytics shim: pushes events to window.dataLayer (picked up by GTM/GA4 if added later).
export function track(event, props = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...props });
}

export function initTracking() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track]');
    if (el) track(el.dataset.track, { source: el.dataset.source });
  });
}
