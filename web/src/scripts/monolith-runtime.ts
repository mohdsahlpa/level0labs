import Lenis from 'lenis';

const CROCKFORD_ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz';
const CROCKFORD_CHECK = '0123456789abcdefghjkmnpqrstvwxyz*~$=u';

function encodeCrockford32(value: number, width = 6): string {
  let n = Math.max(0, Math.floor(value));
  let out = '';
  do {
    out = CROCKFORD_ALPHABET[n % 32] + out;
    n = Math.floor(n / 32);
  } while (n > 0);
  return out.padStart(width, '0');
}

function crockfordTag(prefix: string, seq: number): string {
  const cleanPrefix = (prefix.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'L⁰').slice(0, 6);
  const body = encodeCrockford32(seq, 6);
  const check = CROCKFORD_CHECK[seq % 37];
  return `${cleanPrefix}-${body}-${check}`;
}

function renderDeterministicMatrix(serial: string): string {
  const cells = 11;
  const size = 128;
  const cell = size / cells;
  let hash = 2166136261;
  for (let i = 0; i < serial.length; i++) {
    hash ^= serial.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const rects: string[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        const lr = r < 3 ? r : r - (cells - 3);
        const lc = c < 3 ? c : c - (cells - 3);
        filled = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        const bitIndex = (r * cells + c) % 31;
        const mixed = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        filled = ((mixed >>> bitIndex) & 1) === 1;
      }
      if (filled) {
        const x = (c * cell).toFixed(2);
        const y = (r * cell).toFixed(2);
        const w = (cell + 0.2).toFixed(2);
        rects.push(`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="#111315" />`);
      }
    }
  }
  return rects.join('');
}

let activeLenis: Lenis | null = null;
let activeRaf = 0;
let activeResizeObserver: ResizeObserver | null = null;
let activeObservers: IntersectionObserver[] = [];
let globalBound = false;
let consolePrinted = false;
let lastFocused: HTMLElement | null = null;

function setMobileMenu(open: boolean, restoreFocus = false): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  if (!toggle || !drawer) return;

  toggle.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('data-state', open ? 'open' : 'closed');
  drawer.setAttribute('aria-hidden', String(!open));
  if (open) {
    drawer.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    activeLenis?.stop();
    const firstLink = drawer.querySelector<HTMLElement>('a, button');
    firstLink?.focus();
  } else {
    drawer.setAttribute('inert', '');
    document.body.style.overflow = '';
    activeLenis?.start();
    if (restoreFocus) toggle.focus();
  }
}

function cleanupPage(): void {
  setMobileMenu(false, false);
  if (activeRaf) {
    cancelAnimationFrame(activeRaf);
    activeRaf = 0;
  }
  activeResizeObserver?.disconnect();
  activeResizeObserver = null;
  activeObservers.forEach((io) => io.disconnect());
  activeObservers = [];
  activeLenis?.destroy();
  activeLenis = null;
}

function updateHudMetrics(): void {
  const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const transferEl = document.querySelector<HTMLElement>('[data-hud-transfer]');
  const domEl = document.querySelector<HTMLElement>('[data-hud-dom]');
  const cookieEl = document.querySelector<HTMLElement>('[data-hud-cookies]');
  if (transferEl) {
    const kb =
      navEntry && navEntry.transferSize > 0
        ? `${(navEntry.transferSize / 1024).toFixed(1)} kb`
        : `${(document.documentElement.outerHTML.length / 1024).toFixed(1)} kb (dom)`;
    transferEl.textContent = kb;
  }
  if (domEl) {
    const ms = navEntry ? Math.max(1, Math.round(navEntry.domInteractive)) : 12;
    domEl.textContent = `${ms} ms`;
  }
  if (cookieEl) {
    const count = document.cookie ? document.cookie.split(';').filter(Boolean).length : 0;
    cookieEl.textContent = String(count);
  }
}

function setInspect(active: boolean): void {
  document.body.classList.toggle('l0-xray', active);
  document
    .querySelectorAll<HTMLButtonElement>('[data-inspect-toggle]')
    .forEach((b) => b.setAttribute('aria-pressed', String(active)));
  const hud = document.querySelector<HTMLElement>('[data-inspect-hud]');
  if (hud) hud.hidden = !active;
  if (active) updateHudMetrics();
}

function setBriefOpen(open: boolean): void {
  const modal = document.querySelector<HTMLElement>('[data-brief-modal]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-brief-close]');
  if (!modal) return;
  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    modal.hidden = false;
    closeBtn?.focus();
  } else {
    modal.hidden = true;
    lastFocused?.focus();
  }
}

function flipBriefPolarity(): void {
  const sheet = document.querySelector<HTMLElement>('[data-brief-sheet]');
  if (!sheet) return;
  const isChalk = sheet.getAttribute('data-polarity') === 'chalk';
  sheet.setAttribute('data-polarity', isChalk ? 'dark' : 'chalk');
  sheet.classList.toggle('bg-chalk', !isChalk);
  sheet.classList.toggle('text-ink-light', !isChalk);
  sheet.classList.toggle('bg-graphite', isChalk);
  sheet.classList.toggle('text-ink-dark', isChalk);
  sheet.querySelectorAll<HTMLElement>('[data-brief-accent]').forEach((el) => {
    el.classList.toggle('text-oxide-light', !isChalk);
    el.classList.toggle('text-oxide', isChalk);
  });
}

function setCmdOpen(open: boolean): void {
  const modal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const output = document.querySelector<HTMLElement>('[data-cmd-output]');
  const actions = document.querySelectorAll<HTMLButtonElement>('[data-cmd-action]');
  if (!modal) return;
  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    modal.hidden = false;
    if (input) {
      input.value = '';
      input.focus();
    }
    if (output) output.hidden = true;
    actions.forEach((b) => (b.hidden = false));
  } else {
    modal.hidden = true;
    lastFocused?.focus();
  }
}

function bindGlobalShortcuts(): void {
  if (globalBound) return;
  globalBound = true;

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    const cmdModal = document.querySelector<HTMLElement>('[data-cmd-modal]');
    const briefModal = document.querySelector<HTMLElement>('[data-brief-modal]');

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCmdOpen(Boolean(cmdModal?.hidden));
      return;
    }
    if (!typing && e.key === '/') {
      e.preventDefault();
      setCmdOpen(true);
      return;
    }
    if (!typing && e.shiftKey && e.key.toLowerCase() === 'x') {
      e.preventDefault();
      setInspect(!document.body.classList.contains('l0-xray'));
      return;
    }
    if (!typing && e.shiftKey && e.key.toLowerCase() === 'p' && briefModal && !briefModal.hidden) {
      e.preventDefault();
      flipBriefPolarity();
      return;
    }
    if (e.key === 'Escape') {
      const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
      if (mobileDrawer?.getAttribute('data-state') === 'open') setMobileMenu(false, true);
      else if (cmdModal && !cmdModal.hidden) setCmdOpen(false);
      else if (briefModal && !briefModal.hidden) setBriefOpen(false);
      else if (document.body.classList.contains('l0-xray')) setInspect(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
      if (mobileDrawer?.getAttribute('data-state') === 'open') setMobileMenu(false, false);
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      const header = document.querySelector<HTMLElement>('[data-site-header]');
      header?.classList.toggle('is-scrolled', window.scrollY > 18);
    },
    { passive: true }
  );
}

function initPage(): void {
  cleanupPage();
  bindGlobalShortcuts();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  // 1. Styled DevTools Console Dossier (once per session)
  if (!consolePrinted) {
    consolePrinted = true;
    console.log(
      '%c L⁰ labs %c zero layers. pure signal. \n%cstatic cloudflare pages edge build · 0 cookies · 0 third-party trackers.\ninspecting source before hiring? good instinct.\ndirect principal line: brief@level0labs.com',
      'background:#0E1012;color:#EFECE4;font-weight:700;padding:4px 8px;border:1px solid #3E434C;',
      'background:#D06B4D;color:#111315;font-weight:700;padding:4px 8px;',
      'color:#969A94;font-family:monospace;line-height:1.6;'
    );
  }

  // 2. Desktop-only Lenis Smooth Scroll + Subtle Hero Parallax Drift
  const parallaxEl = document.querySelector<HTMLElement>('[data-parallax-img]');
  if (!reducedMotion && !isCoarsePointer) {
    activeLenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      respectReducedMotion: true,
    });

    const tick = (time: number) => {
      activeLenis?.raf(time);
      if (parallaxEl) {
        const y = Math.min(48, window.scrollY * 0.055);
        parallaxEl.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.04)`;
      }
      activeRaf = requestAnimationFrame(tick);
    };
    activeRaf = requestAnimationFrame(tick);

    activeResizeObserver = new ResizeObserver(() => activeLenis?.resize());
    activeResizeObserver.observe(document.body);

    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector<HTMLElement>(href);
        if (target && activeLenis) {
          e.preventDefault();
          activeLenis.scrollTo(target, { offset: -72 });
        }
      });
    });
  }

  // 3. Progressive Aperture Reveals (crawler, jump-link & scroll-restoration safe)
  const revealNodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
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
    revealNodes.forEach((el) => {
      if (el.getBoundingClientRect().top <= window.innerHeight * 1.05) {
        el.setAttribute('data-reveal', 'visible');
      } else {
        io.observe(el);
      }
    });
    activeObservers.push(io);
  } else {
    revealNodes.forEach((el) => el.setAttribute('data-reveal', 'visible'));
  }

  // 4. Right-Edge Scroll Depth Rail
  const sections = document.querySelectorAll<HTMLElement>('[data-depth-index]');
  const railItems = document.querySelectorAll<HTMLElement>('[data-rail-item]');
  if (sections.length && railItems.length && 'IntersectionObserver' in window) {
    const railIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeIdx = entry.target.getAttribute('data-depth-index');
          railItems.forEach((item) => {
            const isActive = item.getAttribute('data-rail-item') === activeIdx;
            item.classList.toggle('text-oxide', isActive);
            item.classList.toggle('text-ink-dark-muted/50', !isActive);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => railIo.observe(sec));
    activeObservers.push(railIo);
  }

  // 5. Subtle Hero Precision Crosshair (only visible on active pointer hover)
  const field = document.querySelector<HTMLElement>('[data-crosshair-field]');
  if (field && !reducedMotion && !isCoarsePointer) {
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
      if (!pending) {
        pending = true;
        requestAnimationFrame(() => {
          if (xBar) xBar.style.transform = `translate3d(${lx.toFixed(1)}px, 0, 0)`;
          if (yBar) yBar.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
          if (readout) {
            readout.textContent = `x:${String(Math.round(lx)).padStart(4, '0')} · y:${String(Math.round(ly)).padStart(4, '0')}`;
          }
          pending = false;
        });
      }
    });
  }

  // 6. Unboxed Discipline Spotlight Accordion
  const triggers = document.querySelectorAll<HTMLButtonElement>('[data-discipline-trigger]');
  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      triggers.forEach((other) => {
        const panelId = other.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        const icon = other.querySelector<HTMLElement>('[data-discipline-icon]');
        const shouldOpen = other === btn ? !expanded : false;
        other.setAttribute('aria-expanded', String(shouldOpen));
        if (panel) panel.hidden = !shouldOpen;
        if (icon) icon.textContent = shouldOpen ? '−' : '+';
      });
    });
  });

  // 7. Monospace Decode Hover Settle
  if (!reducedMotion) {
    document.querySelectorAll<HTMLElement>('[data-decode]').forEach((el) => {
      const target = el.getAttribute('data-decode') || el.textContent || '';
      const chars = '0123456789abcdef-';
      el.addEventListener('mouseenter', () => {
        let frame = 0;
        const total = 8;
        const timer = window.setInterval(() => {
          frame++;
          el.textContent = target
            .split('')
            .map((ch, idx) =>
              idx < Math.floor((frame / total) * target.length)
                ? ch
                : chars[(frame + idx * 3) % chars.length]
            )
            .join('');
          if (frame >= total) {
            el.textContent = target;
            window.clearInterval(timer);
          }
        }, 20);
      });
    });
  }

  // 8. Animated Mobile Curtain Drawer Toggle
  const mobileToggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen, isOpen);
    });
    mobileDrawer.querySelectorAll<HTMLElement>('[data-mobile-nav-link]').forEach((item) => {
      item.addEventListener('click', () => setMobileMenu(false, false));
    });
  }

  // Sync initial scroll state for sticky header hairline
  document.querySelector<HTMLElement>('[data-site-header]')?.classList.toggle('is-scrolled', window.scrollY > 18);

  // 9. [ inspect L⁰ ] HUD + Brief Modal + Command Palette Buttons
  document.querySelectorAll<HTMLButtonElement>('[data-inspect-toggle]').forEach((b) =>
    b.addEventListener('click', () => setInspect(!document.body.classList.contains('l0-xray')))
  );
  document.querySelector<HTMLButtonElement>('[data-inspect-close]')?.addEventListener('click', () => setInspect(false));

  document.querySelectorAll<HTMLButtonElement>('[data-brief-open]').forEach((b) =>
    b.addEventListener('click', () => setBriefOpen(true))
  );
  document.querySelector<HTMLButtonElement>('[data-brief-close]')?.addEventListener('click', () => setBriefOpen(false));
  document.querySelector<HTMLButtonElement>('[data-polarity-toggle]')?.addEventListener('click', flipBriefPolarity);
  const briefModal = document.querySelector<HTMLElement>('[data-brief-modal]');
  briefModal?.addEventListener('click', (e) => {
    if (e.target === briefModal) setBriefOpen(false);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-cmd-open]').forEach((b) =>
    b.addEventListener('click', () => setCmdOpen(true))
  );
  document.querySelector<HTMLButtonElement>('[data-cmd-close]')?.addEventListener('click', () => setCmdOpen(false));
  const cmdModal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) setCmdOpen(false);
  });

  const cmdInput = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const cmdOutput = document.querySelector<HTMLElement>('[data-cmd-output]');
  const cmdActions = document.querySelectorAll<HTMLButtonElement>('[data-cmd-action]');

  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdActions.forEach((b) => {
      b.hidden = !b.textContent?.toLowerCase().includes(q);
    });
  });

  cmdActions.forEach((b) =>
    b.addEventListener('click', () => {
      const action = b.getAttribute('data-cmd-action') || '';
      if (action.startsWith('route:')) {
        setCmdOpen(false);
        window.location.href = action.slice(6);
        return;
      }
      if (action === 'inspect') {
        setCmdOpen(false);
        setInspect(!document.body.classList.contains('l0-xray'));
        return;
      }
      if (action === 'brief') {
        setCmdOpen(false);
        setBriefOpen(true);
        return;
      }
      if (action === 'capacity' && cmdOutput) {
        cmdOutput.textContent = JSON.stringify(
          JSON.parse(document.body.getAttribute('data-capacity') || '{}'),
          null,
          2
        );
        cmdOutput.hidden = false;
        return;
      }
      if (action === 'whoami' && cmdOutput) {
        cmdOutput.textContent =
          'sahl — principal & founder, L⁰ labs\narchetype: signed architecture (solo-principal lab)\nlocation: thrissur, kerala, in (10.5276°n 76.2144°e) · global remote\nmotto: zero layers. pure signal.';
        cmdOutput.hidden = false;
        return;
      }
      if (action === 'copy-email' && cmdOutput) {
        navigator.clipboard?.writeText('brief@level0labs.com').catch(() => {});
        cmdOutput.textContent = '[copied] brief@level0labs.com';
        cmdOutput.hidden = false;
      }
    })
  );

  // 10. Live Browser-Local Crockford-32 Lab Workbench (runs on /lab)
  const labForm = document.querySelector<HTMLFormElement>('[data-lab-form]');
  if (labForm) {
    const labOutput = document.querySelector<HTMLElement>('[data-lab-output]');
    const labStatus = document.querySelector<HTMLElement>('[data-lab-status]');
    const labMatrix = document.querySelector<SVGGElement>('[data-lab-matrix]');
    const labSerialText = document.querySelector<SVGTextElement>('[data-lab-serial-text]');
    const labSvg = document.querySelector<SVGSVGElement>('[data-lab-label-svg]');
    const labCopy = document.querySelector<HTMLButtonElement>('[data-lab-copy]');
    const labDownload = document.querySelector<HTMLButtonElement>('[data-lab-download]');
    let currentTags: string[] = [];

    const refreshLab = () => {
      const prefix = (labForm.elements.namedItem('prefix') as HTMLInputElement)?.value || 'sifl';
      const startRaw = Number((labForm.elements.namedItem('start') as HTMLInputElement)?.value || 1042);
      const countRaw = Number((labForm.elements.namedItem('count') as HTMLInputElement)?.value || 5);
      const start = Number.isFinite(startRaw) ? Math.max(1, Math.min(999999, Math.floor(startRaw))) : 1042;
      const count = Number.isFinite(countRaw) ? Math.max(1, Math.min(12, Math.floor(countRaw))) : 5;

      currentTags = Array.from({ length: count }, (_, i) => crockfordTag(prefix, start + i));
      if (labOutput) labOutput.textContent = currentTags.join('\n');
      const first = currentTags[0];
      if (labMatrix) labMatrix.innerHTML = renderDeterministicMatrix(first);
      if (labSerialText) labSerialText.textContent = first;
      if (labStatus) labStatus.textContent = `${count} tags · client-side`;
    };

    refreshLab();
    labForm.addEventListener('input', refreshLab);
    labCopy?.addEventListener('click', () => {
      const csv = ['sequence,crockford_tag', ...currentTags.map((t, i) => `${i + 1},${t}`)].join('\n');
      navigator.clipboard?.writeText(csv).catch(() => {});
      if (labStatus) labStatus.textContent = 'copied csv to clipboard';
    });
    labDownload?.addEventListener('click', () => {
      if (!labSvg || !currentTags[0]) return;
      const blob = new Blob([labSvg.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentTags[0].toLowerCase()}-label.svg`;
      a.click();
      URL.revokeObjectURL(url);
      if (labStatus) labStatus.textContent = `exported ${currentTags[0]}.svg`;
    });
  }

  // 11. Minimalist Underline Briefing Form
  const briefingForm = document.querySelector<HTMLFormElement>('[data-briefing-form]');
  const briefingStatus = document.querySelector<HTMLElement>('[data-briefing-status]');
  if (briefingForm && briefingStatus) {
    briefingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(briefingForm);
      const sender = String(data.get('sender') || '').trim();
      const contact = String(data.get('contact') || '').trim();
      const notes = String(data.get('notes') || '').trim();

      const setErr = (field: string, msg: string) => {
        const el = briefingForm.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
        if (el) el.textContent = msg;
      };

      setErr('sender', sender ? '' : 'enter your name & organization.');
      setErr('contact', contact ? '' : 'enter an email or whatsapp number.');
      setErr('notes', notes.length >= 10 ? '' : 'share a short note (10+ characters).');

      if (!sender || !contact || notes.length < 10) {
        briefingStatus.hidden = true;
        return;
      }

      const subject = encodeURIComponent(`L⁰ briefing // ${sender.toLowerCase()}`);
      const body = encodeURIComponent(
        `from: ${sender}\nreply via: ${contact}\n\nscope:\n${notes}`
      );
      const mailtoHref = `mailto:brief@level0labs.com?subject=${subject}&body=${body}`;
      briefingStatus.innerHTML =
        `[brief packaged] zero trackers used. opening mail client — or <a href="${mailtoHref}" class="underline">dispatch directly to brief@level0labs.com</a>.`;
      briefingStatus.hidden = false;
      window.location.href = mailtoHref;
    });
  }
}

document.addEventListener('astro:before-swap', cleanupPage);
document.addEventListener('astro:page-load', initPage);
