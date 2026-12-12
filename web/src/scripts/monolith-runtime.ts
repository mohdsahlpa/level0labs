import { SITE } from '../data/site';
import { cleanupHeroOrbital, initHeroOrbital } from './hero-orbital';
import {
  cleanupInteractions,
  createPageHandles,
  initBriefingForm,
  initCrosshair,
  initDisciplinesAndDecode,
  initFieldLogFilter,
  initRevealAndRail,
  initSmoothScroll,
} from './interactions';
import { cleanupFilaments, initLiquidFilaments } from './liquid-filaments';
import { initPolarity, preservePolarityAcrossSwap, washPolarity } from './liquid-polarity';
import {
  flipBriefPolarity,
  initOverlays,
  resetOverlays,
  setBriefOpen,
  setCmdOpen,
  setMobileMenu,
} from './overlays';
import {
  applyPendingNavFlowToSwap,
  bindSurfaceGlobals,
  initDirectionalNavPills,
  initMobileScrollSpotlight,
  initSpecularPlates,
  registerWebMcpTools,
  syncScrollVernier,
} from './surface-fx';

const DESKTOP_BREAKPOINT = 1024;
const HEADER_SCROLL_THRESHOLD = 18;

const handles = createPageHandles();
let globalBound = false;
let consolePrinted = false;
let pageInitialized = false;
let initialDocumentBoot = true;

function toggleScrollLock(locked: boolean): void {
  if (locked) handles.lenis?.stop();
  else handles.lenis?.start();
}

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
    const briefModal = document.querySelector<HTMLElement>('[data-brief-modal]');
    const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCmdOpen(Boolean(cmdModal?.hidden));
    } else if (!isTyping && e.key === '/') {
      e.preventDefault();
      setCmdOpen(true);
    } else if (!isTyping && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (briefModal && !briefModal.hidden) flipBriefPolarity();
      else washPolarity();
    } else if (e.key === 'Escape') {
      if (mobileDrawer?.getAttribute('data-state') === 'open')
        setMobileMenu(false, true, toggleScrollLock);
      else if (cmdModal && !cmdModal.hidden) setCmdOpen(false);
      else if (briefModal && !briefModal.hidden) setBriefOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= DESKTOP_BREAKPOINT) {
      const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
      if (mobileDrawer?.getAttribute('data-state') === 'open') {
        setMobileMenu(false, false, toggleScrollLock);
      }
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      document
        .querySelector<HTMLElement>('[data-site-header]')
        ?.classList.toggle('is-scrolled', window.scrollY > HEADER_SCROLL_THRESHOLD);
    },
    { passive: true }
  );
}

function cleanupPage(e?: Event): void {
  const swapEvent = e as (Event & { newDocument?: Document }) | undefined;
  if (swapEvent?.newDocument) {
    preservePolarityAcrossSwap(swapEvent.newDocument);
    applyPendingNavFlowToSwap(swapEvent.newDocument);
  }
  resetOverlays(toggleScrollLock);
  cleanupHeroOrbital();
  cleanupInteractions(handles);
  cleanupFilaments();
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
  initRevealAndRail(handles, reducedMotion);
  initCrosshair(handles, reducedMotion, isCoarse);
  initDisciplinesAndDecode(handles, reducedMotion);
  initFieldLogFilter(handles, reducedMotion);
  initLiquidFilaments(reducedMotion);
  initDirectionalNavPills(handles, reducedMotion);
  initSpecularPlates(reducedMotion, isCoarse);
  initMobileScrollSpotlight(handles, reducedMotion, isCoarse);
  initOverlays(toggleScrollLock);
  initBriefingForm(handles, reducedMotion);
  requestAnimationFrame(() => {
    syncScrollVernier();
    document
      .querySelector<HTMLElement>('[data-site-header]')
      ?.classList.toggle('is-scrolled', window.scrollY > HEADER_SCROLL_THRESHOLD);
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
