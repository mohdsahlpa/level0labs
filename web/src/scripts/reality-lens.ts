const LENS_WIDTH = 232;
const GLASS_CENTER_Y = 68;
const TOTAL_EST_HEIGHT = 178;
const VIEWPORT_PAD = 8;

const SECTION_LABELS: Record<string, string> = {
  '00': '00 · presence',
  '01': '01 · disciplines',
  '02': '02 · selected proof',
  '03': '03 · signed architecture',
  '04': '04 · briefing',
};

let lensActive = false;
let spaceHeld = false;
let lensBound = false;
let lastX = 0;
let lastY = 0;
let hasPointerCoords = false;
let moveRaf = 0;

function describeTarget(el: Element | null, isCoarse: boolean): string {
  if (!el) return isCoarse ? 'drag to scan · 0 trackers' : 'L⁰ · 0 trackers';

  const fieldEntry = el.closest<HTMLElement>('[data-field-entry]');
  if (fieldEntry?.id) return `${fieldEntry.id.replace('l0', 'L⁰')} · verified record`;

  const depth = el.closest<HTMLElement>('[data-depth-index]')?.getAttribute('data-depth-index');
  if (depth && SECTION_LABELS[depth]) return SECTION_LABELS[depth];

  if (el.closest('header')) return 'L⁰ · navigation';
  if (el.closest('footer')) return 'L⁰ · 0 cookies · 0 trackers';
  return isCoarse ? 'drag to scan · 0 trackers' : 'L⁰ · archival layer';
}

function positionAndInspect(cx: number, cy: number): void {
  const lens = document.querySelector<HTMLElement>('[data-reality-lens]');
  if (!lens || lens.hidden) return;

  const clampedX = Math.max(LENS_WIDTH / 2 + VIEWPORT_PAD, Math.min(window.innerWidth - LENS_WIDTH / 2 - VIEWPORT_PAD, cx));
  const clampedY = Math.max(
    GLASS_CENTER_Y + VIEWPORT_PAD,
    Math.min(window.innerHeight - (TOTAL_EST_HEIGHT - GLASS_CENTER_Y) - VIEWPORT_PAD, cy)
  );

  lens.style.transform = `translate3d(${(clampedX - LENS_WIDTH / 2).toFixed(1)}px, ${(clampedY - GLASS_CENTER_Y).toFixed(1)}px, 0)`;

  const targetEl = document.elementFromPoint(clampedX, clampedY);
  const inspected = targetEl && !lens.contains(targetEl) ? targetEl : null;
  const labelEl = lens.querySelector<HTMLElement>('[data-lens-label]');
  if (labelEl) {
    labelEl.textContent = describeTarget(inspected, lens.getAttribute('data-mode') === 'drag');
  }
}

export function isRealityLensActive(): boolean {
  return lensActive;
}

export function setRealityLens(active: boolean): void {
  const lens = document.querySelector<HTMLElement>('[data-reality-lens]');
  lensActive = active;
  if (!active) spaceHeld = false;

  document
    .querySelectorAll<HTMLButtonElement>('[data-inspect-toggle]')
    .forEach((btn) => btn.setAttribute('aria-pressed', String(active)));

  if (!lens) return;
  lens.hidden = !active;
  if (!active) return;

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  lens.setAttribute('data-mode', isCoarse ? 'drag' : 'follow');

  const startX = !isCoarse && hasPointerCoords ? lastX : window.innerWidth / 2;
  const startY = !isCoarse && hasPointerCoords ? lastY : window.innerHeight * 0.44;
  lastX = startX;
  lastY = startY;
  positionAndInspect(startX, startY);
}

export function bindRealityLensGlobals(): void {
  if (lensBound) return;
  lensBound = true;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;
      hasPointerCoords = true;
      if (!lensActive || moveRaf) return;
      moveRaf = requestAnimationFrame(() => {
        positionAndInspect(lastX, lastY);
        moveRaf = 0;
      });
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const activeEl = document.activeElement as HTMLElement | null;
    const tag = (activeEl?.tagName || '').toLowerCase();
    const isInteractiveFocus =
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select' ||
      tag === 'button' ||
      tag === 'a' ||
      tag === 'summary' ||
      Boolean(activeEl?.isContentEditable);
    if (isInteractiveFocus) return;

    const cmdOpen = !document.querySelector<HTMLElement>('[data-cmd-modal]')?.hidden;
    const briefOpen = !document.querySelector<HTMLElement>('[data-brief-modal]')?.hidden;
    const drawerOpen = document.querySelector<HTMLElement>('[data-mobile-drawer]')?.getAttribute('data-state') === 'open';
    if (cmdOpen || briefOpen || drawerOpen || lensActive) return;

    e.preventDefault();
    spaceHeld = true;
    setRealityLens(true);
  });

  document.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && spaceHeld) {
      spaceHeld = false;
      setRealityLens(false);
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      if (!lensActive || moveRaf) return;
      moveRaf = requestAnimationFrame(() => {
        positionAndInspect(lastX, lastY);
        moveRaf = 0;
      });
    },
    { passive: true }
  );

  window.addEventListener('blur', () => {
    if (spaceHeld) {
      spaceHeld = false;
      setRealityLens(false);
    }
  });
}

export function initRealityLensHandle(): void {
  const lens = document.querySelector<HTMLElement>('[data-reality-lens]');
  const handle = lens?.querySelector<HTMLElement>('[data-lens-handle]');
  if (!lens || !handle) return;

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  handle.addEventListener('pointerdown', (e) => {
    if (lens.getAttribute('data-mode') !== 'drag') return;
    if ((e.target as HTMLElement | null)?.closest('[data-inspect-close]')) return;
    dragging = true;
    offsetX = e.clientX - lastX;
    offsetY = e.clientY - lastY;
    handle.setPointerCapture?.(e.pointerId);
  });

  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lastX = e.clientX - offsetX;
    lastY = e.clientY - offsetY;
    if (moveRaf) return;
    moveRaf = requestAnimationFrame(() => {
      positionAndInspect(lastX, lastY);
      moveRaf = 0;
    });
  });

  const endDrag = () => {
    dragging = false;
  };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
}
