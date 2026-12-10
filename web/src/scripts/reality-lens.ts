const LENS_WIDTH = 284;
const GLASS_CENTER_Y = 77;
const TOTAL_EST_HEIGHT = 236;
const VIEWPORT_PAD = 8;

let lensActive = false;
let spaceHeld = false;
let lensBound = false;
let lastX = 0;
let lastY = 0;
let hasPointerCoords = false;
let moveRaf = 0;

function formatElementTag(el: Element | null): string {
  if (!el) return 'void surface';
  const tag = el.tagName.toLowerCase();
  if (el.id) return `${tag}#${el.id.toLowerCase()}`;
  const section = el.closest<HTMLElement>('[data-depth-index]');
  const depth = section?.getAttribute('data-depth-index');
  if (depth) return `${tag} · sec ${depth}`;
  const fieldEntry = el.closest<HTMLElement>('[data-field-entry]');
  if (fieldEntry?.id) return `${tag} · ${fieldEntry.id}`;
  return tag;
}

function getTransferLabel(): string {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const kb =
    nav && nav.transferSize > 0
      ? (nav.transferSize / 1024).toFixed(1)
      : (document.documentElement.outerHTML.length / 1024).toFixed(1);
  const cookies = document.cookie ? document.cookie.split(';').filter(Boolean).length : 0;
  return `${kb} kb · ${cookies} cookies · 0 trackers`;
}

function positionAndInspect(cx: number, cy: number): void {
  const lens = document.querySelector<HTMLElement>('[data-reality-lens]');
  if (!lens || lens.hidden) return;

  const clampedX = Math.max(LENS_WIDTH / 2 + VIEWPORT_PAD, Math.min(window.innerWidth - LENS_WIDTH / 2 - VIEWPORT_PAD, cx));
  const clampedY = Math.max(
    GLASS_CENTER_Y + VIEWPORT_PAD,
    Math.min(window.innerHeight - (TOTAL_EST_HEIGHT - GLASS_CENTER_Y) - VIEWPORT_PAD, cy)
  );

  const left = clampedX - LENS_WIDTH / 2;
  const top = clampedY - GLASS_CENTER_Y;
  lens.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;

  const coordsEl = lens.querySelector<HTMLElement>('[data-lens-coords]');
  if (coordsEl) {
    coordsEl.textContent = `x:${String(Math.round(clampedX)).padStart(4, '0')} y:${String(Math.round(clampedY)).padStart(4, '0')}`;
  }

  const targetEl = document.elementFromPoint(clampedX, clampedY);
  const inspected = targetEl && !lens.contains(targetEl) ? targetEl : null;

  const nameEl = lens.querySelector<HTMLElement>('[data-lens-target]');
  const specEl = lens.querySelector<HTMLElement>('[data-lens-spec]');
  if (nameEl) nameEl.textContent = formatElementTag(inspected);

  if (specEl && inspected) {
    const rect = inspected.getBoundingClientRect();
    const cs = window.getComputedStyle(inspected);
    const primaryFont = (cs.fontFamily.split(',')[0] || 'sans').replace(/['"]/g, '').trim().toLowerCase();
    specEl.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)} px · ${primaryFont} ${cs.fontSize}`;
  }
}

export function isRealityLensActive(): boolean {
  return lensActive;
}

export function setRealityLens(active: boolean): void {
  const lens = document.querySelector<HTMLElement>('[data-reality-lens]');
  lensActive = active;
  if (!active) spaceHeld = false;

  document.body.classList.toggle('l0-xray', active);
  document.body.classList.toggle('l0-lens-active', active);
  document
    .querySelectorAll<HTMLButtonElement>('[data-inspect-toggle]')
    .forEach((btn) => btn.setAttribute('aria-pressed', String(active)));

  if (!lens) return;
  lens.hidden = !active;
  if (!active) return;

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  lens.setAttribute('data-mode', isCoarse ? 'drag' : 'follow');

  const metricsEl = lens.querySelector<HTMLElement>('[data-lens-metrics]');
  if (metricsEl) metricsEl.textContent = getTransferLabel();

  const hintEl = lens.querySelector<HTMLElement>('[data-lens-hint]');
  if (hintEl) hintEl.textContent = isCoarse ? 'drag bar to scan' : 'hold space / shift+x';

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
