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

const activeRailSyncers: Array<() => void> = [];
let railResizeBound = false;

export function syncLiquidInkRails(): void {
  activeRailSyncers.forEach((sync) => sync());
}

export function initLiquidInkRails(reducedMotion: boolean): void {
  activeRailSyncers.length = 0;

  if (!railResizeBound) {
    railResizeBound = true;
    window.addEventListener('resize', syncLiquidInkRails, { passive: true });
  }

  const rails = document.querySelectorAll<HTMLElement>('[data-liquid-rail]');
  rails.forEach((rail) => {
    const ink = rail.querySelector<HTMLElement>('[data-liquid-ink]');
    const items = Array.from(rail.querySelectorAll<HTMLElement>('[data-liquid-item]'));
    if (!ink || !items.length) return;

    const bottomOffset = Number(rail.getAttribute('data-ink-offset') || '10');

    const getRestItem = (): HTMLElement | null =>
      items.find(
        (el) => el.getAttribute('aria-current') === 'page' || el.getAttribute('aria-pressed') === 'true'
      ) || null;

    const moveTo = (target: HTMLElement | null): void => {
      if (!target || target.offsetWidth === 0) {
        ink.style.opacity = '0';
        return;
      }
      const x = target.offsetLeft;
      const y = target.offsetTop + target.offsetHeight - bottomOffset;
      const w = target.offsetWidth;
      ink.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scaleX(${w.toFixed(1)})`;
      ink.style.opacity = '1';
    };

    const syncToRest = () => moveTo(getRestItem());
    activeRailSyncers.push(syncToRest);

    items.forEach((item) => {
      item.addEventListener('pointerenter', () => moveTo(item));
      item.addEventListener('focus', () => moveTo(item));
      item.addEventListener('click', () => requestAnimationFrame(syncToRest));
    });

    rail.addEventListener('pointerleave', syncToRest);
    rail.addEventListener('focusout', (e) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !rail.contains(next)) syncToRest();
    });

    // Defer initial measure to rAF to avoid forced reflow; enable liquid transition on the following frame
    requestAnimationFrame(() => {
      rail.setAttribute('data-liquid-rail', 'ready');
      syncToRest();
      if (!reducedMotion) {
        requestAnimationFrame(() => {
          ink.setAttribute('data-animated', 'true');
        });
      }
    });
  });
}
