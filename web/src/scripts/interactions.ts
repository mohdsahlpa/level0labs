import Lenis from 'lenis';
import { SITE } from '../data/site';
import { detectClickFlowSide, syncScrollVernier, triggerPillFlow } from './surface-fx';

const HEADER_OFFSET = -72;
const LENIS_LERP = 0.085;
const PARALLAX_FACTOR = 0.055;
const PARALLAX_MAX_PX = 48;
const DECODE_FRAMES = 8;
const DECODE_INTERVAL_MS = 20;
const MIN_NOTES_LENGTH = 10;

export interface PageHandles {
  lenis: Lenis | null;
  rafId: number;
  resizeObserver: ResizeObserver | null;
  observers: IntersectionObserver[];
  timers: Set<number>;
}

export function createPageHandles(): PageHandles {
  return { lenis: null, rafId: 0, resizeObserver: null, observers: [], timers: new Set() };
}

export function cleanupInteractions(handles: PageHandles): void {
  if (handles.rafId) cancelAnimationFrame(handles.rafId);
  handles.resizeObserver?.disconnect();
  handles.observers.forEach((io) => io.disconnect());
  handles.timers.forEach((id) => window.clearInterval(id));
  handles.lenis?.destroy();
  handles.rafId = 0;
  handles.resizeObserver = null;
  handles.observers = [];
  handles.timers.clear();
  handles.lenis = null;
}

export function initSmoothScroll(handles: PageHandles, reducedMotion: boolean, isCoarse: boolean): void {
  if (reducedMotion || isCoarse) return;

  const parallaxEl = document.querySelector<HTMLElement>('[data-parallax-img]');
  handles.lenis = new Lenis({ lerp: LENIS_LERP, smoothWheel: true, respectReducedMotion: true });

  const tick = (time: number) => {
    handles.lenis?.raf(time);
    if (parallaxEl) {
      const offsetY = Math.min(PARALLAX_MAX_PX, window.scrollY * PARALLAX_FACTOR);
      parallaxEl.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(1.04)`;
    }
    handles.rafId = requestAnimationFrame(tick);
  };
  handles.rafId = requestAnimationFrame(tick);

  handles.resizeObserver = new ResizeObserver(() => handles.lenis?.resize());
  handles.resizeObserver.observe(document.body);

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href') || '';
      const isSamePageRoot = href.startsWith('/#') && window.location.pathname === '/';
      if (!href.startsWith('#') && !isSamePageRoot) return;
      const hash = href.startsWith('/#') ? href.slice(1) : href;
      if (hash.length <= 1) return;
      const target = document.querySelector<HTMLElement>(hash);
      if (target && handles.lenis) {
        e.preventDefault();
        handles.lenis.scrollTo(target, { offset: HEADER_OFFSET });
      }
    });
  });
}

export function initRevealAndRail(handles: PageHandles, reducedMotion: boolean): void {
  const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.setAttribute('data-reveal', 'visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
    );
    // Defer initial geometry reads into rAF to prevent forced reflow right after astro:page-load writes
    requestAnimationFrame(() => {
      const vh = window.innerHeight * 1.05;
      const aboveFold = revealNodes.map((el) => el.getBoundingClientRect().top <= vh);
      document.documentElement.classList.add('js-motion');
      revealNodes.forEach((el, idx) => {
        if (aboveFold[idx]) el.setAttribute('data-reveal', 'visible');
        else io.observe(el);
      });
    });
    handles.observers.push(io);
  } else {
    revealNodes.forEach((el) => el.setAttribute('data-reveal', 'visible'));
  }

  const sections = document.querySelectorAll<HTMLElement>('[data-depth-index]');
  const railItems = document.querySelectorAll<HTMLElement>('[data-rail-item]');
  if (!sections.length || !railItems.length || !('IntersectionObserver' in window)) return;

  const railIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeIdx = entry.target.getAttribute('data-depth-index');
        railItems.forEach((item) => {
          const isActive = item.getAttribute('data-rail-item') === activeIdx;
          item.classList.toggle('text-oxide', isActive);
          item.classList.toggle('text-ink-dark-muted', !isActive);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sections.forEach((sec) => railIo.observe(sec));
  handles.observers.push(railIo);
}

export function initCrosshair(reducedMotion: boolean, isCoarse: boolean): void {
  const field = document.querySelector<HTMLElement>('[data-crosshair-field]');
  if (!field || reducedMotion || isCoarse) return;

  const xBar = field.querySelector<HTMLElement>('[data-crosshair-x]');
  const yBar = field.querySelector<HTMLElement>('[data-crosshair-y]');
  const readout = field.querySelector<HTMLElement>('[data-crosshair-readout]');
  let pending = false;
  let lx = 0;
  let ly = 0;

  field.addEventListener('pointermove', (e) => {
    const rect = field.getBoundingClientRect();
    lx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    ly = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      if (xBar) xBar.style.transform = `translate3d(${lx.toFixed(1)}px, 0, 0)`;
      if (yBar) yBar.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
      if (readout) {
        readout.textContent = `x:${String(Math.round(lx)).padStart(4, '0')} · y:${String(Math.round(ly)).padStart(4, '0')}`;
      }
      pending = false;
    });
  });
}

function setAccordionState(trigger: HTMLButtonElement, open: boolean): void {
  const panelId = trigger.getAttribute('aria-controls');
  const panel = panelId ? document.getElementById(panelId) : null;
  trigger.setAttribute('aria-expanded', String(open));
  if (!panel) return;
  panel.setAttribute('data-open', String(open));
  panel.setAttribute('aria-hidden', String(!open));
  if (open) panel.removeAttribute('inert');
  else panel.setAttribute('inert', '');
}

export function initDisciplinesAndDecode(handles: PageHandles, reducedMotion: boolean): void {
  const scheduleLayoutSync = () => {
    const tid = window.setTimeout(() => {
      handles.timers.delete(tid);
      handles.lenis?.resize();
      syncScrollVernier();
    }, 420);
    handles.timers.add(tid);
  };

  const disciplineTriggers = document.querySelectorAll<HTMLButtonElement>('[data-discipline-trigger]');
  disciplineTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      disciplineTriggers.forEach((other) => setAccordionState(other, other === btn ? !expanded : false));
      scheduleLayoutSync();
    });
  });

  const faqTriggers = document.querySelectorAll<HTMLButtonElement>('[data-faq-trigger]');
  faqTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      setAccordionState(btn, !expanded);
      scheduleLayoutSync();
    });
  });

  if (reducedMotion) return;
  const activeTimers = new WeakMap<HTMLElement, number>();
  const chars = '0123456789abcdef-';

  document.querySelectorAll<HTMLElement>('[data-decode]').forEach((el) => {
    const target = el.getAttribute('data-decode') || el.textContent || '';
    el.addEventListener('mouseenter', () => {
      const prev = activeTimers.get(el);
      if (prev) {
        window.clearInterval(prev);
        handles.timers.delete(prev);
      }
      let frame = 0;
      const timerId = window.setInterval(() => {
        frame++;
        el.textContent = target
          .split('')
          .map((ch, idx) =>
            idx < Math.floor((frame / DECODE_FRAMES) * target.length)
              ? ch
              : chars[(frame + idx * 3) % chars.length]
          )
          .join('');
        if (frame >= DECODE_FRAMES) {
          el.textContent = target;
          window.clearInterval(timerId);
          handles.timers.delete(timerId);
          activeTimers.delete(el);
        }
      }, DECODE_INTERVAL_MS);
      activeTimers.set(el, timerId);
      handles.timers.add(timerId);
    });
  });
}

export function initFieldLogFilter(handles: PageHandles, reducedMotion = false): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-field-filter]');
  const entries = document.querySelectorAll<HTMLElement>('[data-field-entry]');
  const countEl = document.querySelector<HTMLElement>('[data-field-filter-count]');
  if (!buttons.length || !entries.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const selected = btn.getAttribute('data-field-filter') || 'all';
      const side = detectClickFlowSide(btn, e.clientX);
      let visibleCount = 0;

      buttons.forEach((other) => {
        const isActive = other === btn;
        other.setAttribute('aria-pressed', String(isActive));
        other.classList.toggle('text-ink-dark', isActive);
        other.classList.toggle('text-ink-dark-muted', !isActive);
        if (!isActive) other.removeAttribute('data-flow');
      });

      if (!reducedMotion) triggerPillFlow(btn, side);

      entries.forEach((entry) => {
        const match = selected === 'all' || entry.getAttribute('data-field-entry') === selected;
        entry.hidden = !match;
        if (match) {
          entry.setAttribute('data-reveal', 'visible');
          visibleCount++;
        }
      });

      if (countEl) countEl.textContent = `showing ${visibleCount} of ${entries.length} records`;
      handles.lenis?.resize();
      syncScrollVernier();
    });
  });
}

export function initBriefingForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-briefing-form]');
  const status = document.querySelector<HTMLElement>('[data-briefing-status]');
  if (!form || !status) return;

  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const renderFallback = (sender: string, contact: string, notes: string): void => {
    const waText = encodeURIComponent(`hi sahl, L⁰ labs briefing\nfrom: ${sender}\ncontact: ${contact}\n\nscope:\n${notes}`);
    const waHref = `${SITE.whatsapp.url}?text=${waText}`;
    const subject = encodeURIComponent(`L⁰ briefing // ${sender.toLowerCase()}`);
    const body = encodeURIComponent(`from: ${sender}\nreply via: ${contact}\n\nscope:\n${notes}`);
    const mailtoHref = `mailto:${SITE.email}?subject=${subject}&body=${body}`;

    const waLink = document.createElement('a');
    waLink.href = waHref;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.className = 'underline text-oxide';
    waLink.textContent = `send directly on whatsapp (${SITE.whatsapp.display})`;

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    mailLink.className = 'underline';
    mailLink.textContent = `open email (${SITE.email})`;

    status.replaceChildren(
      document.createTextNode('[brief prepared] '),
      waLink,
      document.createTextNode(' or '),
      mailLink,
      document.createTextNode('.')
    );
    status.hidden = false;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const sender = String(data.get('sender') || '').trim();
    const contact = String(data.get('contact') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    const honeypot = String(data.get('company_website') || '').trim();

    const checks: Array<[string, string]> = [
      ['sender', sender ? '' : 'enter your name & organization.'],
      ['contact', contact ? '' : 'enter an email or whatsapp number.'],
      ['notes', notes.length >= MIN_NOTES_LENGTH ? '' : `share a short note (${MIN_NOTES_LENGTH}+ characters).`],
    ];

    let firstInvalid: HTMLElement | null = null;
    for (const [name, errorMsg] of checks) {
      const input = form.elements.namedItem(name) as HTMLElement | null;
      const errEl = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
      if (errEl) errEl.textContent = errorMsg;
      if (input) input.setAttribute('aria-invalid', String(Boolean(errorMsg)));
      if (errorMsg && !firstInvalid) firstInvalid = input;
    }

    if (firstInvalid) {
      status.hidden = true;
      firstInvalid.focus();
      return;
    }

    const originalLabel = submitBtn?.textContent || SITE.primaryCta;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'sending brief...';
    }

    try {
      const res = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender, contact, notes, company_website: honeypot }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };

      if (res.ok && json.ok) {
        status.replaceChildren(
          document.createTextNode(
            `[brief delivered] ${SITE.principal.name} received your note and replies directly within 24 hours.`
          )
        );
        status.hidden = false;
        form.reset();
      } else {
        renderFallback(sender, contact, notes);
      }
    } catch {
      renderFallback(sender, contact, notes);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}
