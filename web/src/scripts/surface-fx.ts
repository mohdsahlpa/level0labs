import { CAPACITY, DISCIPLINES, FIELD_LOG, OFFERS, SITE } from '../data/site';
import type { PageHandles } from './interactions';

const TAP_INTERACTIVE_SELECTOR =
  'a, button, summary, [data-field-filter], [data-discipline-trigger]';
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

interface PendingNavFlow {
  side: FlowSide;
  match: string;
}

let pendingNavFlow: PendingNavFlow | null = null;
let navSpyLockUntil = 0;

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

export function setActiveNavMatch(
  match: string,
  root: Document = document,
  flowSide?: FlowSide | null
): void {
  const desktopLinks = root.querySelectorAll<HTMLAnchorElement>(
    '[data-pill-group="nav"] [data-nav-pill]'
  );
  desktopLinks.forEach((link) => {
    const isActive = link.getAttribute('data-nav-match') === match;
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
      link.removeAttribute('data-flow');
    }
    link.classList.toggle('text-ink-dark', isActive);
    link.classList.toggle('text-ink-dark-muted', !isActive);
    link.classList.toggle('hover:text-ink-dark', !isActive);

    const idxEl = link.querySelector<HTMLElement>('[data-nav-index]');
    if (idxEl) {
      idxEl.classList.toggle('text-oxide', isActive);
      idxEl.classList.toggle('text-ink-dark-muted', !isActive);
    }

    if (isActive && flowSide) {
      if (root === document) triggerPillFlow(link, flowSide);
      else link.setAttribute('data-flow', flowSide);
    }
  });

  const mobileLinks = root.querySelectorAll<HTMLAnchorElement>(
    '[data-mobile-nav-link][data-nav-match]'
  );
  mobileLinks.forEach((link) => {
    const isActive = link.getAttribute('data-nav-match') === match;
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');

    const labelEl = link.querySelector<HTMLElement>('[data-mobile-nav-label]');
    if (labelEl) {
      labelEl.classList.toggle('text-ink-dark', isActive);
      labelEl.classList.toggle('text-ink-dark-muted', !isActive);
    }
  });
}

export function applyPendingNavFlowToSwap(newDocument: Document): void {
  if (!pendingNavFlow) return;
  const { side, match } = pendingNavFlow;
  pendingNavFlow = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setActiveNavMatch(match, newDocument, reduced ? null : side);
  if (match === '/#about' || match === '/#disciplines') {
    navSpyLockUntil = performance.now() + 1000;
  }
}

const HOME_ANCHOR_SECTIONS: Record<string, string> = {
  '/#disciplines': 'disciplines',
  '/#about': 'about',
};

export function initDirectionalNavPills(handles: PageHandles, reducedMotion: boolean): void {
  const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';
  const navGroup = document.querySelector<HTMLElement>('[data-pill-group="nav"]');

  if (isHome) {
    const hashMatch = Object.entries(HOME_ANCHOR_SECTIONS).find(
      ([, secId]) => window.location.hash === `#${secId}`
    )?.[0];
    if (hashMatch) {
      setActiveNavMatch(hashMatch, document, null);
      navSpyLockUntil = performance.now() + 900;
    }
  }

  const bindNavLink = (link: HTMLAnchorElement, animateDesktop: boolean) => {
    link.addEventListener('click', (e) => {
      const match = link.getAttribute('data-nav-match') || '/';
      const side = detectClickFlowSide(link, e.clientX);
      const isAlreadyHome =
        window.location.pathname === '/' || window.location.pathname === '/index.html';

      const targetSecId = HOME_ANCHOR_SECTIONS[match];
      if (isAlreadyHome && targetSecId) {
        e.preventDefault();
        navSpyLockUntil = performance.now() + 950;
        setActiveNavMatch(match, document, animateDesktop && !reducedMotion ? side : null);
        if (window.location.hash !== `#${targetSecId}`) {
          history.replaceState(null, '', `/#${targetSecId}`);
        }
        const secEl = document.getElementById(targetSecId);
        if (secEl) {
          if (handles.lenis) handles.lenis.scrollTo(secEl, { offset: -72 });
          else secEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      if (isAlreadyHome && match === '/') {
        e.preventDefault();
        navSpyLockUntil = performance.now() + 950;
        setActiveNavMatch('/', document, animateDesktop && !reducedMotion ? side : null);
        if (window.location.hash) {
          history.replaceState(null, '', '/');
        }
        if (handles.lenis) handles.lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }

      if (link.getAttribute('aria-current') === 'page') {
        if (animateDesktop && !reducedMotion) triggerPillFlow(link, side);
      } else {
        pendingNavFlow = { side, match };
      }
    });
  };

  if (navGroup) {
    navGroup.querySelectorAll<HTMLAnchorElement>('[data-nav-pill]').forEach((link) => {
      bindNavLink(link, true);
    });
  }

  document
    .querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link][data-nav-match]')
    .forEach((link) => {
      bindNavLink(link, false);
    });

  if (!isHome || !('IntersectionObserver' in window)) return;
  const visibleSections = new Map<string, boolean>();
  const spyTargets = Object.entries(HOME_ANCHOR_SECTIONS)
    .map(([match, secId]) => ({ match, el: document.getElementById(secId) }))
    .filter((item): item is { match: string; el: HTMLElement } => Boolean(item.el));

  if (!spyTargets.length) return;

  const sectionOrder = ['/', '/#disciplines', '/#about'];
  const spyIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const matched = spyTargets.find((t) => t.el === entry.target);
        if (matched) visibleSections.set(matched.match, entry.isIntersecting);
      }
      if (performance.now() < navSpyLockUntil) return;

      const targetMatch = visibleSections.get('/#about')
        ? '/#about'
        : visibleSections.get('/#disciplines')
          ? '/#disciplines'
          : '/';
      const current =
        document
          .querySelector<HTMLElement>('[data-pill-group="nav"] [aria-current="page"]')
          ?.getAttribute('data-nav-match') || '/';
      if (current === targetMatch) return;

      const flowSide: FlowSide | null = reducedMotion
        ? null
        : sectionOrder.indexOf(targetMatch) > sectionOrder.indexOf(current)
          ? 'left'
          : 'right';
      setActiveNavMatch(targetMatch, document, flowSide);
    },
    { rootMargin: '-28% 0px -45% 0px', threshold: 0.01 }
  );

  for (const target of spyTargets) {
    spyIo.observe(target.el);
  }
  handles.observers.push(spyIo);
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
