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

const NAV_FLOW_KEY = 'l0-nav-flow';

export type FlowSide = 'left' | 'right';

export function detectClickFlowSide(el: HTMLElement, clientX: number): FlowSide {
  const rect = el.getBoundingClientRect();
  if (!rect.width || clientX <= 0) return 'left';
  return clientX - rect.left <= rect.width / 2 ? 'left' : 'right';
}

export function triggerPillFlow(el: HTMLElement, side: FlowSide): void {
  el.removeAttribute('data-flow');
  // Force one clean animation restart for repeated same-element clicks
  requestAnimationFrame(() => {
    el.setAttribute('data-flow', side);
  });
}

export function initDirectionalNavPills(reducedMotion: boolean): void {
  const navGroup = document.querySelector<HTMLElement>('[data-pill-group="nav"]');
  if (!navGroup) return;

  const links = navGroup.querySelectorAll<HTMLAnchorElement>('[data-nav-pill]');
  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const side = detectClickFlowSide(link, e.clientX);
      try {
        window.sessionStorage.setItem(NAV_FLOW_KEY, side);
      } catch {
        // Ignore restricted storage
      }
      if (link.getAttribute('aria-current') === 'page' && !reducedMotion) {
        triggerPillFlow(link, side);
      }
    });
  });

  if (reducedMotion) return;

  let pendingSide: FlowSide | null = null;
  try {
    const raw = window.sessionStorage.getItem(NAV_FLOW_KEY);
    if (raw === 'left' || raw === 'right') {
      pendingSide = raw;
      window.sessionStorage.removeItem(NAV_FLOW_KEY);
    }
  } catch {
    pendingSide = null;
  }

  if (pendingSide) {
    const activeLink = navGroup.querySelector<HTMLElement>('[aria-current="page"]');
    if (activeLink) triggerPillFlow(activeLink, pendingSide);
  }
}
