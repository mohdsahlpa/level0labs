import { SITE } from '../data/site';
import { cleanupHeroOrbital, initHeroOrbital } from './hero-orbital';
import {
  cleanupInteractions,
  createPageHandles,
  initBriefingForm,
  initDisciplinesAndDecode,
  initFieldLogFilter,
  initReveal,
  initSmoothScroll,
} from './interactions';
import { initPolarity, preservePolarityAcrossSwap, washPolarity } from './liquid-polarity';
import { initOverlays, resetOverlays, setCmdOpen } from './overlays';
import {
  bindSurfaceGlobals,
  initMobileScrollSpotlight,
  initSpecularPlates,
  registerWebMcpTools,
  syncScrollVernier,
} from './surface-fx';

const handles = createPageHandles();
let globalBound = false;
let consolePrinted = false;
let pageInitialized = false;
let initialDocumentBoot = true;

function printConsoleDossier(): void {
  if (consolePrinted) return;
  consolePrinted = true;
  console.log(
    `%c ${SITE.name} %c ${SITE.motto} \n%cstatic cloudflare pages edge build · 0 cookies · 0 third-party trackers.\ninspecting source before hiring? good instinct.\ndirect principal line: ${SITE.email}`,
    'background:#0E1012;color:#EFECE4;font-weight:700;padding:4px 8px;border:1px solid #3E434C;',
    'background:#D06B4D;color:#111315;font-weight:700;padding:4px 8px;',
    'color:#969A94;font-family:monospace;line-height:1.6;'
  );
}

function bindGlobalListeners(): void {
  if (globalBound) return;
  globalBound = true;

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
    const cmdModal = document.querySelector<HTMLElement>('[data-cmd-modal]');

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCmdOpen(Boolean(cmdModal?.hidden));
    } else if (!isTyping && e.key === '/') {
      e.preventDefault();
      setCmdOpen(true);
    } else if (!isTyping && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      washPolarity();
    } else if (e.key === 'Escape' && cmdModal && !cmdModal.hidden) {
      setCmdOpen(false);
    }
  });
}

function cleanupPage(e?: Event): void {
  const swapEvent = e as (Event & { newDocument?: Document }) | undefined;
  if (swapEvent?.newDocument) {
    preservePolarityAcrossSwap(swapEvent.newDocument);
  }
  resetOverlays();
  cleanupHeroOrbital();
  cleanupInteractions(handles);
}

function resetHomeScrollOnLoad(): void {
  if (!initialDocumentBoot) return;
  initialDocumentBoot = false;

  const nav = window.performance?.getEntriesByType?.('navigation')?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  const isReload = nav?.type === 'reload';
  if (window.location.pathname === '/' && (!window.location.hash || isReload)) {
    window.scrollTo(0, 0);
  }
}

function initPage(): void {
  cleanupPage();
  resetHomeScrollOnLoad();
  initPolarity();
  bindGlobalListeners();
  bindSurfaceGlobals();
  registerWebMcpTools();
  printConsoleDossier();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;

  initSmoothScroll(handles, reducedMotion, isCoarse);
  initHeroOrbital(reducedMotion, isCoarse);
  initReveal(handles, reducedMotion);
  initDisciplinesAndDecode(handles, reducedMotion);
  initFieldLogFilter(handles, reducedMotion);
  initSpecularPlates(reducedMotion, isCoarse);
  initMobileScrollSpotlight(handles, reducedMotion, isCoarse);
  initOverlays({
    onLockChange: (locked) => {
      if (locked) handles.lenis?.stop();
      else handles.lenis?.start();
    },
    onScrollToHash: (hash) => {
      const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';
      const target = isHome ? document.querySelector<HTMLElement>(hash) : null;
      if (!target) return false;
      if (handles.lenis) handles.lenis.scrollTo(target, { offset: -16 });
      else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', `/${hash}`);
      return true;
    },
  });
  initBriefingForm(handles, reducedMotion);
  requestAnimationFrame(() => {
    syncScrollVernier();
  });
}

function bootPage(): void {
  if (pageInitialized) return;
  pageInitialized = true;
  initPage();
}

document.addEventListener('astro:before-swap', (e) => {
  pageInitialized = false;
  cleanupPage(e);
});
document.addEventListener('astro:page-load', bootPage);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootPage, { once: true });
} else {
  bootPage();
}
