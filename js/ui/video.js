// YouTube without the YouTube weight: nothing loads until the user asks for the video.
import { openDialog } from './dialogs.js';
import { track } from '../lib/track.js';

const embed = (id, title) => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  f.title = title;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  return f;
};

export function initVideo() {
  // Inline facades swap themselves for the player
  document.querySelectorAll('[data-video-facade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.videoFacade;
      const frame = embed(id, btn.dataset.videoTitle || 'Vídeo');
      const wrap = document.createElement('div');
      wrap.className = 'video-facade';
      wrap.appendChild(frame);
      btn.replaceWith(wrap);
      frame.focus();
      track('video_play', { id });
    });
  });

  // Dialog player
  const dialog = document.getElementById('video-dialog');
  if (!dialog) return;
  const slot = dialog.querySelector('[data-video-frame]');
  document.querySelectorAll('[data-video-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.videoOpen;
      const title = btn.dataset.videoTitle || 'Vídeo';
      slot.replaceChildren(embed(id, title));
      dialog.setAttribute('aria-label', title);
      openDialog(dialog, btn);
      track('video_play', { id });
    });
  });
  // Stop playback once the exit transition is over
  dialog.addEventListener('close', () => setTimeout(() => slot.replaceChildren(), 220));
}
