// BRShare — entry point. Plain ES modules, no build step.
// Vendor globals (gsap, ScrollTrigger, SplitText, CustomEase, Lenis) load first as deferred scripts.
import { gsap, ScrollTrigger, SplitText, CustomEase } from './lib/env.js';
import { initTracking } from './lib/track.js';
import { initScroll } from './motion/scroll.js';
import { initTheme } from './motion/theme.js';
import { initHeader } from './motion/header.js';
import { initReveal } from './motion/reveal.js';
import { initTitles } from './motion/titles.js';
import { initManifesto } from './motion/manifesto.js';
import { initMediaWindow } from './motion/media-window.js';
import { initModels } from './motion/models.js';
import { initMethod } from './motion/method.js';
import { initProjects } from './motion/projects.js';
import { initHeroExit } from './motion/hero.js';
import { initRing3D } from './motion/ring3d.js';
import { initTilt } from './motion/tilt.js';
import { initNumbers } from './motion/numbers.js';
import { initMagnetic } from './motion/magnetic.js';
import { initDialogs } from './ui/dialogs.js';
import { initMobileMenu } from './ui/mobile-menu.js';
import { initLeadForm } from './ui/lead-form.js';
import { initVideo } from './ui/video.js';
import { initAccordion } from './ui/accordion.js';
import { initWhatsAppPill } from './ui/whatsapp-pill.js';

function boot() {
  if (gsap) {
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    CustomEase.create('brOut', '0.23,1,0.32,1');
    CustomEase.create('brInOut', '0.77,0,0.175,1');
  }

  initTracking();
  initScroll();
  initTheme();
  initHeader();
  const titlesReady = initTitles(); // must run before initReveal (reduced-motion fallback adds [data-reveal])
  initReveal();
  initDialogs();
  initMobileMenu();
  initLeadForm();
  initVideo();
  initAccordion();
  initWhatsAppPill();
  initRing3D(); // before initMethod: the method ring's ripple() is attached here
  initMethod();
  initTilt();
  initNumbers();
  initMagnetic();

  if (gsap) {
    const mm = gsap.matchMedia();
    // Create scroll-linked effects in page order
    initHeroExit(mm);
    const manifestoReady = initManifesto();
    initMediaWindow(mm);
    initModels(mm);
    initProjects(mm);

    Promise.all([titlesReady, manifestoReady]).then(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  window.__br = true;
}

boot();
