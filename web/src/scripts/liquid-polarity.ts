const STORAGE_KEY = 'l0-polarity';
const WASH_DURATION_MS = 680;
const WASH_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

export type SurfacePolarity = 'void' | 'chalk';

function readStoredPolarity(): SurfacePolarity {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === 'chalk' ? 'chalk' : 'void';
  } catch {
    return 'void';
  }
}

function savePolarity(polarity: SurfacePolarity): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, polarity);
  } catch {
    // Ignore restricted storage contexts
  }
}

export function getCurrentPolarity(): SurfacePolarity {
  return document.documentElement.getAttribute('data-polarity') === 'chalk' ? 'chalk' : 'void';
}

export function applyPolarity(polarity: SurfacePolarity): void {
  const root = document.documentElement;
  const isChalk = polarity === 'chalk';
  if (isChalk) root.setAttribute('data-polarity', 'chalk');
  else root.removeAttribute('data-polarity');

  savePolarity(polarity);

  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = isChalk ? '#EFECE4' : '#0E1012';

  document.querySelectorAll<HTMLButtonElement>('[data-polarity-wash]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isChalk));
    const label = btn.querySelector<HTMLElement>('[data-polarity-label]');
    if (label) label.textContent = isChalk ? 'void mode' : 'chalk mode';
  });
}

export function initPolarity(): void {
  applyPolarity(readStoredPolarity());
}

export function preservePolarityAcrossSwap(newDocument: Document): void {
  const isChalk = getCurrentPolarity() === 'chalk';
  if (isChalk) newDocument.documentElement.setAttribute('data-polarity', 'chalk');
  else newDocument.documentElement.removeAttribute('data-polarity');
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
}

let activeTransition: ViewTransitionLike | null = null;

export function washPolarity(originX?: number, originY?: number): void {
  const next: SurfacePolarity = getCurrentPolarity() === 'chalk' ? 'void' : 'chalk';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startVT = (
    document as Document & {
      startViewTransition?: (cb: () => void) => ViewTransitionLike;
    }
  ).startViewTransition;

  if (activeTransition) {
    activeTransition.skipTransition?.();
    activeTransition = null;
    document.documentElement.classList.remove('polarity-transitioning');
    applyPolarity(next);
    return;
  }

  if (reducedMotion || typeof startVT !== 'function') {
    applyPolarity(next);
    return;
  }

  const x = typeof originX === 'number' && originX > 0 ? originX : window.innerWidth - 72;
  const y = typeof originY === 'number' && originY > 0 ? originY : 34;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const root = document.documentElement;
  root.classList.add('polarity-transitioning');

  try {
    const vt = startVT.call(document, () => applyPolarity(next));
    activeTransition = vt;
    vt.ready
      .then(() => {
        if (activeTransition !== vt) return;
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
              `circle(${maxRadius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
            ],
          },
          {
            duration: WASH_DURATION_MS,
            easing: WASH_EASING,
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (activeTransition === vt) activeTransition = null;
        root.classList.remove('polarity-transitioning');
      });
  } catch {
    activeTransition = null;
    root.classList.remove('polarity-transitioning');
    applyPolarity(next);
  }
}
