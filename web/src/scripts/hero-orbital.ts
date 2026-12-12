const SPRING_STIFFNESS = 0.048;
const SPRING_DAMPING = 0.86;
const SETTLE_EPSILON = 0.0008;

interface OrbitalHandles {
  rafId: number;
  cleanupFns: Array<() => void>;
}

const state: OrbitalHandles = {
  rafId: 0,
  cleanupFns: [],
};

export function cleanupHeroOrbital(): void {
  if (state.rafId) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
  }
  while (state.cleanupFns.length) {
    const fn = state.cleanupFns.pop();
    fn?.();
  }
}

export function initHeroOrbital(reducedMotion: boolean, isCoarse: boolean): void {
  cleanupHeroOrbital();
  if (reducedMotion) return;

  const hero = document.querySelector<HTMLElement>('[data-hero-scrub]');
  const bodyPath = hero?.querySelector<SVGPathElement>('[data-obsidian-body]');
  const sheenPath = hero?.querySelector<SVGPathElement>('[data-obsidian-sheen]');
  const rimPath = hero?.querySelector<SVGPathElement>('[data-obsidian-rim]');
  const sheenGrad = hero?.querySelector<SVGRadialGradientElement>('#l0-obsidian-sheen');

  if (!hero || !bodyPath || !sheenPath || !rimPath || !sheenGrad) return;

  let tx = 0;
  let ty = 0;
  let sx = 0;
  let sy = 0;
  let vx = 0;
  let vy = 0;

  let targetSheenX = 890;
  let targetSheenY = 230;
  let curSheenX = 890;
  let curSheenY = 230;
  let targetSheenOp = 0.45;
  let curSheenOp = 0.45;

  let scrollFlatten = 0;

  const renderFrame = () => {
    const tension = 1 - scrollFlatten * 0.52;
    const bx = sx * 64 * tension;
    const by = sy * 54 * tension;

    const p0x = 410;
    const p0y = -24;
    const c1x = 570 + bx * 0.45;
    const c1y = 265 + by * 0.6 - scrollFlatten * 48;
    const c2x = 845 + bx * 0.9;
    const c2y = 395 + by * 0.85 - scrollFlatten * 72;
    const p3x = 1230;
    const p3y = 485 - scrollFlatten * 46;

    const curve = `M ${p0x} ${p0y} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p3x} ${p3y.toFixed(1)}`;
    const closedBody = `${curve} L 1230 -24 Z`;
    rimPath.setAttribute('d', curve);
    bodyPath.setAttribute('d', closedBody);
    sheenPath.setAttribute('d', closedBody);

    sheenGrad.setAttribute('cx', curSheenX.toFixed(1));
    sheenGrad.setAttribute('cy', curSheenY.toFixed(1));
    sheenPath.style.opacity = curSheenOp.toFixed(3);
    rimPath.style.opacity = Math.min(0.95, curSheenOp + 0.2).toFixed(3);
  };

  const step = () => {
    vx = (vx + (tx - sx) * SPRING_STIFFNESS) * SPRING_DAMPING;
    vy = (vy + (ty - sy) * SPRING_STIFFNESS) * SPRING_DAMPING;
    sx += vx;
    sy += vy;

    curSheenX += (targetSheenX - curSheenX) * 0.09;
    curSheenY += (targetSheenY - curSheenY) * 0.09;
    curSheenOp += (targetSheenOp - curSheenOp) * 0.08;

    renderFrame();

    const moving =
      Math.abs(tx - sx) > SETTLE_EPSILON ||
      Math.abs(ty - sy) > SETTLE_EPSILON ||
      Math.abs(vx) > SETTLE_EPSILON ||
      Math.abs(vy) > SETTLE_EPSILON ||
      Math.abs(targetSheenX - curSheenX) > 0.3 ||
      Math.abs(targetSheenY - curSheenY) > 0.3 ||
      Math.abs(targetSheenOp - curSheenOp) > 0.005;

    if (moving) {
      state.rafId = window.requestAnimationFrame(step);
    } else {
      state.rafId = 0;
    }
  };

  const wake = () => {
    if (!state.rafId) {
      state.rafId = window.requestAnimationFrame(step);
    }
  };

  const onScroll = () => {
    const span = Math.max(360, window.innerHeight * 0.8);
    scrollFlatten = Math.min(1, Math.max(0, window.scrollY / span));
    wake();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  state.cleanupFns.push(() => window.removeEventListener('scroll', onScroll));

  if (!isCoarse) {
    const onPointerMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      tx = Math.max(-1, Math.min(1, (nx - 0.62) * 1.55));
      ty = Math.max(-1, Math.min(1, (ny - 0.35) * 1.55));

      targetSheenX = Math.max(460, Math.min(1180, nx * 1200));
      targetSheenY = Math.max(20, Math.min(520, ny * 720));
      targetSheenOp = 0.88;
      wake();
    };

    const onPointerLeave = () => {
      tx = 0;
      ty = 0;
      targetSheenX = 890;
      targetSheenY = 230;
      targetSheenOp = 0.45;
      wake();
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave, { passive: true });
    state.cleanupFns.push(
      () => hero.removeEventListener('pointermove', onPointerMove),
      () => hero.removeEventListener('pointerleave', onPointerLeave)
    );
  }

  renderFrame();
}
