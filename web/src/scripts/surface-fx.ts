import type { PageHandles } from './interactions';

const TAP_INTERACTIVE_SELECTOR = 'a, button, summary, [data-field-filter], [data-discipline-trigger]';
const MOBILE_FOCUS_SELECTOR = '[data-spotlight-item], [data-proof-plate], [data-field-entry]';
const RIPPLE_FAILSAFE_MS = 420;
const HAPTIC_MS = 8;

let surfaceBound = false;

export function syncScrollVernier(): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  document.documentElement.style.setProperty('--l0-progress', progress.toFixed(4));
}

function spawnLiquidRipple(x: number, y: number): void {
  const ripple = document.createElement('span');
  ripple.className = 'liquid-ripple';
  ripple.setAttribute('aria-hidden', 'true');
  ripple.style.left = `${x.toFixed(1)}px`;
  ripple.style.top = `${y.toFixed(1)}px`;
  document.body.appendChild(ripple);

  let removed = false;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    ripple.remove();
  };
  ripple.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, RIPPLE_FAILSAFE_MS);
}

export function bindSurfaceGlobals(): void {
  if (surfaceBound) return;
  surfaceBound = true;

  let scrollRaf = 0;

  window.addEventListener(
    'scroll',
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        syncScrollVernier();
        scrollRaf = 0;
      });
    },
    { passive: true }
  );

  window.addEventListener('resize', syncScrollVernier, { passive: true });

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(TAP_INTERACTIVE_SELECTOR);
      if (!target) return;

      const isTouchLike = e.pointerType !== 'mouse';
      const isPrimaryBtn = target.classList.contains('btn-hardware');
      if (!isTouchLike && !isPrimaryBtn) return;

      spawnLiquidRipple(e.clientX, e.clientY);
      if (e.pointerType === 'touch' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(HAPTIC_MS);
        } catch {
          // Ignore browsers blocking vibration before user gesture policy
        }
      }
    },
    { passive: true }
  );
}

export function initMobileScrollSpotlight(
  handles: PageHandles,
  reducedMotion: boolean,
  isCoarse: boolean
): void {
  if (!isCoarse || reducedMotion || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll<HTMLElement>(MOBILE_FOCUS_SELECTOR);
  if (!targets.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-scroll-active', 'true');
        } else {
          entry.target.removeAttribute('data-scroll-active');
        }
      });
    },
    { rootMargin: '-36% 0px -42% 0px', threshold: 0.05 }
  );

  targets.forEach((el) => io.observe(el));
  handles.observers.push(io);
}

const INK_STIFFNESS = 0.16;
const INK_DAMPING = 0.72;
const INK_EPSILON = 0.15;
const LEAVE_GRACE_MS = 90;

interface InkRailState {
  syncImmediate: () => void;
  syncSmooth: () => void;
  cleanup: () => void;
}

let activeRails: InkRailState[] = [];
let railResizeBound = false;

export function syncLiquidInkRails(immediate = false): void {
  activeRails.forEach((r) => (immediate ? r.syncImmediate() : r.syncSmooth()));
}

export function cleanupLiquidInkRails(): void {
  activeRails.forEach((r) => r.cleanup());
  activeRails = [];
}

export function initLiquidInkRails(reducedMotion: boolean): void {
  cleanupLiquidInkRails();

  if (!railResizeBound) {
    railResizeBound = true;
    window.addEventListener('resize', () => syncLiquidInkRails(true), { passive: true });
  }

  const rails = document.querySelectorAll<HTMLElement>('[data-liquid-rail]');
  rails.forEach((rail) => {
    const ink = rail.querySelector<HTMLElement>('[data-liquid-ink]');
    const items = Array.from(rail.querySelectorAll<HTMLElement>('[data-liquid-item]'));
    if (!ink || !items.length) return;

    const bottomOffset = Number(rail.getAttribute('data-ink-offset') || '10');

    let curX = 0;
    let curY = 0;
    let curW = 0;
    let vx = 0;
    let vy = 0;
    let vw = 0;
    let tgtX = 0;
    let tgtY = 0;
    let tgtW = 0;
    let visible = false;
    let initialized = false;
    let rafId = 0;
    let leaveTimer = 0;

    const applyTransform = () => {
      ink.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scaleX(${Math.max(0, curW).toFixed(2)})`;
    };

    const tick = () => {
      vx = (vx + (tgtX - curX) * INK_STIFFNESS) * INK_DAMPING;
      vy = (vy + (tgtY - curY) * INK_STIFFNESS) * INK_DAMPING;
      vw = (vw + (tgtW - curW) * INK_STIFFNESS) * INK_DAMPING;

      curX += vx;
      curY += vy;
      curW += vw;

      const settled =
        Math.abs(tgtX - curX) < INK_EPSILON &&
        Math.abs(tgtY - curY) < INK_EPSILON &&
        Math.abs(tgtW - curW) < INK_EPSILON &&
        Math.abs(vx) < INK_EPSILON &&
        Math.abs(vy) < INK_EPSILON &&
        Math.abs(vw) < INK_EPSILON;

      if (settled) {
        curX = tgtX;
        curY = tgtY;
        curW = tgtW;
        vx = vy = vw = 0;
        applyTransform();
        rafId = 0;
      } else {
        applyTransform();
        rafId = requestAnimationFrame(tick);
      }
    };

    const getRestItem = (): HTMLElement | null =>
      items.find(
        (el) => el.getAttribute('aria-current') === 'page' || el.getAttribute('aria-pressed') === 'true'
      ) || null;

    const aimAt = (target: HTMLElement | null, immediate: boolean): void => {
      if (leaveTimer) {
        window.clearTimeout(leaveTimer);
        leaveTimer = 0;
      }
      if (!target || target.offsetWidth === 0) {
        visible = false;
        ink.style.opacity = '0';
        return;
      }

      tgtX = target.offsetLeft;
      tgtY = target.offsetTop + target.offsetHeight - bottomOffset - 1;
      tgtW = target.offsetWidth;

      if (immediate || reducedMotion || !initialized || !visible) {
        curX = tgtX;
        curY = tgtY;
        curW = tgtW;
        vx = vy = vw = 0;
        initialized = true;
        visible = true;
        applyTransform();
        ink.style.opacity = '1';
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }

      visible = true;
      ink.style.opacity = '1';
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const syncImmediate = () => aimAt(getRestItem(), true);
    const syncSmooth = () => aimAt(getRestItem(), false);

    items.forEach((item) => {
      item.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        aimAt(item, false);
      });
      item.addEventListener('focus', () => aimAt(item, false));
    });

    rail.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (leaveTimer) window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0;
        syncSmooth();
      }, LEAVE_GRACE_MS);
    });

    rail.addEventListener('focusout', (e) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !rail.contains(next)) syncSmooth();
    });

    requestAnimationFrame(() => {
      rail.setAttribute('data-liquid-rail', 'ready');
      syncImmediate();
    });

    activeRails.push({
      syncImmediate,
      syncSmooth,
      cleanup: () => {
        if (rafId) cancelAnimationFrame(rafId);
        if (leaveTimer) window.clearTimeout(leaveTimer);
        rafId = 0;
        leaveTimer = 0;
      },
    });
  });
}
