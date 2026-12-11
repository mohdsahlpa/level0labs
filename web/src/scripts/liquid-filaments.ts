const NODE_COUNT = 25;
const BASE_Y = 28;
const VIEW_WIDTH = 1000;
const MAX_DEFLECTION = 24;
const SPRING_K = 0.04;
const NEIGHBOR_TENSION = 0.28;
const DAMPING = 0.895;
const POINTER_HIT_BAND = 54;
const ENERGY_EPSILON = 0.025;

interface FilamentState {
  wrap: HTMLElement;
  basePath: SVGPathElement;
  energyPath: SVGPathElement;
  y: Float32Array;
  v: Float32Array;
  active: boolean;
}

let filaments: FilamentState[] = [];
let rafId = 0;
let globalsBound = false;
let prevPointerY: number | null = null;
let prevScrollY = 0;

function buildSmoothPath(y: Float32Array): string {
  const step = VIEW_WIDTH / (NODE_COUNT - 1);
  let d = `M 0 ${BASE_Y}`;
  for (let i = 1; i < NODE_COUNT - 1; i++) {
    const x1 = i * step;
    const y1 = BASE_Y + y[i];
    const xNext = (i + 1) * step;
    const yNext = BASE_Y + y[i + 1];
    const mx = (x1 + xNext) * 0.5;
    const my = (y1 + yNext) * 0.5;
    d += ` Q ${x1.toFixed(1)} ${y1.toFixed(2)} ${mx.toFixed(1)} ${my.toFixed(2)}`;
  }
  d += ` L ${VIEW_WIDTH} ${BASE_Y}`;
  return d;
}

function exciteFilament(f: FilamentState, normX: number, impulse: number, spread = 2.2): void {
  const centerIdx = Math.max(1, Math.min(NODE_COUNT - 2, normX * (NODE_COUNT - 1)));
  for (let i = 1; i < NODE_COUNT - 1; i++) {
    const dist = i - centerIdx;
    const weight = Math.exp(-(dist * dist) / (2 * spread * spread));
    f.v[i] += impulse * weight;
  }
  f.active = true;
  scheduleLoop();
}

function stepSimulation(): void {
  let anyActive = false;

  for (const f of filaments) {
    if (!f.active) continue;
    let maxEnergy = 0;

    for (let i = 1; i < NODE_COUNT - 1; i++) {
      const pull = -SPRING_K * f.y[i];
      const wave = NEIGHBOR_TENSION * (f.y[i - 1] + f.y[i + 1] - 2 * f.y[i]);
      f.v[i] = (f.v[i] + pull + wave) * DAMPING;
    }

    for (let i = 1; i < NODE_COUNT - 1; i++) {
      f.y[i] = Math.max(-MAX_DEFLECTION, Math.min(MAX_DEFLECTION, f.y[i] + f.v[i]));
      const energy = Math.abs(f.y[i]) + Math.abs(f.v[i]) * 2.5;
      if (energy > maxEnergy) maxEnergy = energy;
    }

    if (maxEnergy < ENERGY_EPSILON) {
      f.y.fill(0);
      f.v.fill(0);
      f.active = false;
      const flat = `M 0 ${BASE_Y} L ${VIEW_WIDTH} ${BASE_Y}`;
      f.basePath.setAttribute('d', flat);
      f.energyPath.setAttribute('d', flat);
      f.energyPath.style.opacity = '0';
    } else {
      const d = buildSmoothPath(f.y);
      f.basePath.setAttribute('d', d);
      f.energyPath.setAttribute('d', d);
      f.energyPath.style.opacity = Math.min(0.92, maxEnergy / 9).toFixed(3);
      anyActive = true;
    }
  }

  if (anyActive) {
    rafId = requestAnimationFrame(stepSimulation);
  } else {
    rafId = 0;
  }
}

function scheduleLoop(): void {
  if (!rafId) {
    rafId = requestAnimationFrame(stepSimulation);
  }
}

function bindFilamentGlobals(): void {
  if (globalsBound) return;
  globalsBound = true;
  prevScrollY = window.scrollY;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !filaments.length) return;
      const dy = prevPointerY === null ? 0 : e.clientY - prevPointerY;
      prevPointerY = e.clientY;
      if (Math.abs(dy) < 0.3) return;

      const clampedDy = Math.max(-18, Math.min(18, dy * 0.85));
      for (const f of filaments) {
        const rect = f.wrap.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const midY = rect.top + rect.height * 0.5;
        if (Math.abs(e.clientY - midY) > POINTER_HIT_BAND) continue;
        if (e.clientX < rect.left || e.clientX > rect.right) continue;
        const normX = (e.clientX - rect.left) / Math.max(1, rect.width);
        exciteFilament(f, normX, clampedDy, 1.9);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      const curY = window.scrollY;
      const dy = curY - prevScrollY;
      prevScrollY = curY;
      if (!filaments.length || Math.abs(dy) < 0.6) return;

      const impulse = Math.max(-7.5, Math.min(7.5, -dy * 0.22));
      const vh = window.innerHeight;
      for (const f of filaments) {
        const rect = f.wrap.getBoundingClientRect();
        const midY = rect.top + rect.height * 0.5;
        if (midY < vh * 0.08 || midY > vh * 0.92) continue;
        const centerProximity = 1 - Math.abs(midY / vh - 0.5) * 1.5;
        if (centerProximity <= 0) continue;
        exciteFilament(f, 0.5, impulse * centerProximity, 4.2);
      }
    },
    { passive: true }
  );
}

export function cleanupFilaments(): void {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  filaments = [];
}

export function initLiquidFilaments(reducedMotion: boolean): void {
  cleanupFilaments();
  if (reducedMotion) return;

  bindFilamentGlobals();
  prevScrollY = window.scrollY;
  const nodes = document.querySelectorAll<HTMLElement>('[data-liquid-filament]');
  nodes.forEach((wrap) => {
    const basePath = wrap.querySelector<SVGPathElement>('[data-filament-base]');
    const energyPath = wrap.querySelector<SVGPathElement>('[data-filament-energy]');
    if (!basePath || !energyPath) return;
    filaments.push({
      wrap,
      basePath,
      energyPath,
      y: new Float32Array(NODE_COUNT),
      v: new Float32Array(NODE_COUNT),
      active: false,
    });
  });
}
