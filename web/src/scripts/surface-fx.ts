import type { PageHandles } from './interactions';

const TAP_INTERACTIVE_SELECTOR = 'a, button, summary, [data-field-filter], [data-discipline-trigger]';
const MOBILE_FOCUS_SELECTOR = '[data-spotlight-item], [data-proof-plate], [data-field-entry]';
const TAP_FAILSAFE_MS = 320;
const HAPTIC_MS = 8;

let surfaceBound = false;

export function syncScrollVernier(): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--l0-progress', progress.toFixed(4));
  rootStyle.setProperty('--l0-hy', `${(26 + progress * 44).toFixed(1)}%`);
}

function spawnTapReticle(x: number, y: number): void {
  const pulse = document.createElement('span');
  pulse.className = 'tap-reticle';
  pulse.setAttribute('aria-hidden', 'true');
  pulse.style.left = `${x.toFixed(1)}px`;
  pulse.style.top = `${y.toFixed(1)}px`;
  document.body.appendChild(pulse);

  let removed = false;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    pulse.remove();
  };
  pulse.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, TAP_FAILSAFE_MS);
}

export function bindSurfaceGlobals(): void {
  if (surfaceBound) return;
  surfaceBound = true;

  let pointerRaf = 0;
  let scrollRaf = 0;
  let px = -400;
  let py = -400;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      px = e.clientX;
      py = e.clientY;
      if (pointerRaf) return;
      pointerRaf = requestAnimationFrame(() => {
        const root = document.documentElement;
        root.style.setProperty('--l0-px', `${px.toFixed(1)}px`);
        root.style.setProperty('--l0-py', `${py.toFixed(1)}px`);
        root.classList.add('has-pointer');
        pointerRaf = 0;
      });
    },
    { passive: true }
  );

  document.documentElement.addEventListener('pointerleave', () => {
    document.documentElement.classList.remove('has-pointer');
  });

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

      spawnTapReticle(e.clientX, e.clientY);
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
