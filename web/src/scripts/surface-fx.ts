import { CAPACITY, DISCIPLINES, FIELD_LOG, OFFERS, SITE } from '../data/site';
import type { PageHandles } from './interactions';

const TAP_INTERACTIVE_SELECTOR = 'a, button, summary, [data-field-filter], [data-division-tab]';
const MOBILE_FOCUS_SELECTOR = '[data-spotlight-item], [data-proof-plate], [data-field-entry]';
const RIPPLE_FAILSAFE_MS = 420;
const HAPTIC_MS = 8;

let surfaceBound = false;

export function syncScrollVernier(): void {
  const scrollY = window.scrollY;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  document.documentElement.style.setProperty('--l0-progress', progress.toFixed(4));

  const hero = document.querySelector<HTMLElement>('[data-hero-scrub]');
  if (hero) {
    const heroSpan = Math.max(360, window.innerHeight * 0.78);
    const heroProgress = Math.min(1, Math.max(0, scrollY / heroSpan));
    hero.style.setProperty('--hero-p', heroProgress.toFixed(4));
  }

  const utility = document.querySelector<HTMLElement>('[data-scroll-utility]');
  if (utility) {
    const visible = scrollY > 140;
    utility.setAttribute('data-visible', String(visible));
    utility.inert = !visible;
  }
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
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        TAP_INTERACTIVE_SELECTOR
      );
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

  targets.forEach((el) => {
    io.observe(el);
  });
  handles.observers.push(io);
}

export type FlowSide = 'left' | 'right';

export function detectClickFlowSide(el: HTMLElement, clientX: number): FlowSide {
  const rect = el.getBoundingClientRect();
  if (!rect.width || clientX <= 0) return 'left';
  return clientX - rect.left <= rect.width / 2 ? 'left' : 'right';
}

export function triggerPillFlow(el: HTMLElement, side: FlowSide): void {
  el.removeAttribute('data-flow');
  // Restart animation cleanly in the same frame so there is zero flash on click
  void el.offsetWidth;
  el.setAttribute('data-flow', side);
}

let webMcpRegistered = false;

interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => unknown;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: WebMcpTool) => void;
  };
}

export function registerWebMcpTools(): void {
  if (webMcpRegistered) return;
  const ctx = (navigator as NavigatorWithModelContext).modelContext;
  if (!ctx?.registerTool) return;
  webMcpRegistered = true;

  try {
    ctx.registerTool({
      name: 'l0_get_lab_profile',
      description:
        'Return structured profile of L⁰ labs (level0 labs): principal, location, active and upcoming divisions, engagement tiers, response SLA, and direct contact channels.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => ({
        name: SITE.name,
        legalName: SITE.legalName,
        motto: SITE.motto,
        url: SITE.url,
        principal: SITE.principal,
        contact: {
          email: SITE.email,
          whatsapp: SITE.whatsapp.display,
          whatsappUrl: SITE.whatsapp.url,
          github: SITE.social.github,
          linkedin: SITE.social.linkedin,
        },
        responseSlaHours: CAPACITY.response_sla_hours,
        divisions: DISCIPLINES,
        offers: OFFERS,
      }),
    });

    ctx.registerTool({
      name: 'l0_get_live_capacity',
      description:
        'Return current open project slots, max concurrent slots, quarter, and principal response SLA for L⁰ labs.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => CAPACITY,
    });

    ctx.registerTool({
      name: 'l0_list_field_log',
      description:
        'List verified L⁰ labs client builds and lab products/prototypes with lifecycle statuses, stacks, live deployment URLs, and GitHub repository URLs.',
      inputSchema: {
        type: 'object',
        properties: {
          track: {
            type: 'string',
            enum: ['all', 'client build', 'lab product'],
            description: 'Optional filter by track (defaults to all).',
          },
        },
        additionalProperties: false,
      },
      execute: (args) => {
        const track = typeof args?.track === 'string' ? args.track : 'all';
        const items =
          track === 'all' ? FIELD_LOG : FIELD_LOG.filter((entry) => entry.track === track);
        return { count: items.length, items };
      },
    });
  } catch {
    // Ignore partial or incompatible experimental modelContext implementations
  }
}

export function initSpecularPlates(reducedMotion: boolean, isCoarse: boolean): void {
  if (reducedMotion || isCoarse) return;
  const plates = document.querySelectorAll<HTMLElement>('[data-proof-plate]');
  if (!plates.length) return;

  plates.forEach((plate) => {
    let pending = false;
    let px = 0;
    let py = 0;

    plate.addEventListener(
      'pointermove',
      (e) => {
        const rect = plate.getBoundingClientRect();
        px = e.clientX - rect.left;
        py = e.clientY - rect.top;
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          plate.style.setProperty('--px', `${px.toFixed(1)}px`);
          plate.style.setProperty('--py', `${py.toFixed(1)}px`);
          pending = false;
        });
      },
      { passive: true }
    );
  });
}
