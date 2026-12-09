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
  // Deterministic 11x11 high-contrast geometric identification matrix with quiet zone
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

function initMonolith(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  // 1. styled devtools console dossier (strict lowercase, only L in L⁰ uppercase)
  console.log(
    '%c L⁰ labs %c zero layers. pure signal. \n%cstatic cloudflare pages edge build · 0 cookies · 0 third-party trackers.\ninspecting source before hiring? good instinct.\ndirect principal line: brief@level0labs.com',
    'background:#0E1012;color:#EFECE4;font-weight:700;padding:4px 8px;border:1px solid #3E434C;',
    'background:#D06B4D;color:#111315;font-weight:700;padding:4px 8px;',
    'color:#969A94;font-family:monospace;line-height:1.6;'
  );

  // 2. Desktop-only Lenis Smooth Scroll (strictly gated for mobile & reduced-motion safety)
  let lenis: Lenis | null = null;
  let rafId = 0;

  if (!reducedMotion && !isCoarsePointer) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      respectReducedMotion: true,
    });
    const tick = (time: number) => {
      lenis?.raf(time);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    // Prevent cutoff when dynamic accordions/FAQs expand
    const resizeObserver = new ResizeObserver(() => lenis?.resize());
    resizeObserver.observe(document.body);

    // Smooth internal anchor links via Lenis
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector<HTMLElement>(href);
        if (target && lenis) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -72 });
        }
      });
    });

    document.addEventListener('astro:before-swap', () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      lenis?.destroy();
      lenis = null;
    });
  }

  // 3. Progressive Aperture Reveals (only hides when motion is enabled; crawler-safe)
  const revealNodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((el) => io.observe(el));
  } else {
    revealNodes.forEach((el) => el.setAttribute('data-reveal', 'visible'));
  }

  // 4. Right-Edge Scroll Coordinate Rail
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
            item.classList.toggle('text-ink-dark-muted/60', !isActive);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => railIo.observe(sec));
  }

  // 5. Hero Precision Crosshair Tracker (GPU transform only, zero layout thrash)
  const field = document.querySelector<HTMLElement>('[data-crosshair-field]');
  if (field && !reducedMotion && !isCoarsePointer) {
    const xBar = field.querySelector<HTMLElement>('[data-crosshair-x]');
    const yBar = field.querySelector<HTMLElement>('[data-crosshair-y]');
    const readout = field.querySelector<HTMLElement>('[data-crosshair-readout]');
    let pendingFrame = false;
    let lx = 180;
    let ly = 140;

    field.addEventListener('pointermove', (e) => {
      const rect = field.getBoundingClientRect();
      lx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      ly = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      if (!pendingFrame) {
        pendingFrame = true;
        requestAnimationFrame(() => {
          if (xBar) xBar.style.transform = `translate3d(${lx.toFixed(1)}px, 0, 0)`;
          if (yBar) yBar.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
          if (readout) {
            readout.textContent = `x:${String(Math.round(lx)).padStart(4, '0')} · y:${String(Math.round(ly)).padStart(4, '0')}`;
          }
          pendingFrame = false;
        });
      }
    });
  }

  // 6. Discipline Interactive Hairline Accordion
  const disciplineTriggers = document.querySelectorAll<HTMLButtonElement>('[data-discipline-trigger]');
  disciplineTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      disciplineTriggers.forEach((other) => {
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

  // 7. Field Log Horizontal Track Controls + Monospace Decode Settle
  const track = document.querySelector<HTMLElement>('[data-field-track]');
  const prevBtn = document.querySelector<HTMLButtonElement>('[data-track-prev]');
  const nextBtn = document.querySelector<HTMLButtonElement>('[data-track-next]');
  if (track && prevBtn && nextBtn) {
    const step = () => Math.min(480, Math.max(300, track.clientWidth * 0.72));
    prevBtn.addEventListener('click', () =>
      track.scrollBy({ left: -step(), behavior: reducedMotion ? 'auto' : 'smooth' })
    );
    nextBtn.addEventListener('click', () =>
      track.scrollBy({ left: step(), behavior: reducedMotion ? 'auto' : 'smooth' })
    );
  }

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
        }, 22);
      });
    });
  }

  // 8. Mobile Navigation Toggle
  const mobileToggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link]').forEach((a) => {
      a.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // 9. [ INSPECT L⁰ ] X-Ray Mode & Live Performance Telemetry HUD
  const inspectButtons = document.querySelectorAll<HTMLButtonElement>('[data-inspect-toggle]');
  const inspectHud = document.querySelector<HTMLElement>('[data-inspect-hud]');
  const inspectClose = document.querySelector<HTMLButtonElement>('[data-inspect-close]');

  function updateHudMetrics(): void {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const transferEl = document.querySelector<HTMLElement>('[data-hud-transfer]');
    const domEl = document.querySelector<HTMLElement>('[data-hud-dom]');
    const cookieEl = document.querySelector<HTMLElement>('[data-hud-cookies]');
    if (transferEl) {
      const kb = navEntry && navEntry.transferSize > 0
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
    inspectButtons.forEach((b) => b.setAttribute('aria-pressed', String(active)));
    if (inspectHud) inspectHud.hidden = !active;
    if (active) updateHudMetrics();
  }

  inspectButtons.forEach((b) =>
    b.addEventListener('click', () => setInspect(!document.body.classList.contains('l0-xray')))
  );
  inspectClose?.addEventListener('click', () => setInspect(false));

  // 10. Sample Archival Chalk Brief Modal + Polarity Toggle (Shift+P)
  const briefModal = document.querySelector<HTMLElement>('[data-brief-modal]');
  const briefSheet = document.querySelector<HTMLElement>('[data-brief-sheet]');
  const briefOpenBtns = document.querySelectorAll<HTMLButtonElement>('[data-brief-open]');
  const briefCloseBtn = document.querySelector<HTMLButtonElement>('[data-brief-close]');
  const polarityBtn = document.querySelector<HTMLButtonElement>('[data-polarity-toggle]');
  let lastFocused: HTMLElement | null = null;

  function setBriefOpen(open: boolean): void {
    if (!briefModal) return;
    if (open) {
      lastFocused = document.activeElement as HTMLElement | null;
      briefModal.hidden = false;
      briefCloseBtn?.focus();
    } else {
      briefModal.hidden = true;
      lastFocused?.focus();
    }
  }

  function flipBriefPolarity(): void {
    if (!briefSheet) return;
    const isChalk = briefSheet.getAttribute('data-polarity') === 'chalk';
    briefSheet.setAttribute('data-polarity', isChalk ? 'dark' : 'chalk');
    briefSheet.classList.toggle('bg-chalk', !isChalk);
    briefSheet.classList.toggle('text-ink-light', !isChalk);
    briefSheet.classList.toggle('bg-graphite', isChalk);
    briefSheet.classList.toggle('text-ink-dark', isChalk);
    briefSheet.querySelectorAll<HTMLElement>('[data-brief-accent]').forEach((el) => {
      el.classList.toggle('text-oxide-light', !isChalk);
      el.classList.toggle('text-oxide', isChalk);
    });
  }

  briefOpenBtns.forEach((b) => b.addEventListener('click', () => setBriefOpen(true)));
  briefCloseBtn?.addEventListener('click', () => setBriefOpen(false));
  polarityBtn?.addEventListener('click', flipBriefPolarity);
  briefModal?.addEventListener('click', (e) => {
    if (e.target === briefModal) setBriefOpen(false);
  });

  // 11. Command Palette (Ctrl+K / Cmd+K / /)
  const cmdModal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const cmdInput = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const cmdOutput = document.querySelector<HTMLElement>('[data-cmd-output]');
  const cmdOpenBtns = document.querySelectorAll<HTMLButtonElement>('[data-cmd-open]');
  const cmdCloseBtn = document.querySelector<HTMLButtonElement>('[data-cmd-close]');
  const cmdActionBtns = document.querySelectorAll<HTMLButtonElement>('[data-cmd-action]');

  function setCmdOpen(open: boolean): void {
    if (!cmdModal) return;
    if (open) {
      lastFocused = document.activeElement as HTMLElement | null;
      cmdModal.hidden = false;
      if (cmdInput) {
        cmdInput.value = '';
        cmdInput.focus();
      }
      if (cmdOutput) cmdOutput.hidden = true;
      cmdActionBtns.forEach((b) => (b.hidden = false));
    } else {
      cmdModal.hidden = true;
      lastFocused?.focus();
    }
  }

  function runCommand(action: string): void {
    if (action.startsWith('goto:')) {
      const sel = action.slice(5);
      setCmdOpen(false);
      const target = document.querySelector<HTMLElement>(sel);
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -72 });
        else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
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
  }

  cmdOpenBtns.forEach((b) => b.addEventListener('click', () => setCmdOpen(true)));
  cmdCloseBtn?.addEventListener('click', () => setCmdOpen(false));
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) setCmdOpen(false);
  });
  cmdActionBtns.forEach((b) =>
    b.addEventListener('click', () => runCommand(b.getAttribute('data-cmd-action') || ''))
  );
  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdActionBtns.forEach((b) => {
      b.hidden = !b.textContent?.toLowerCase().includes(q);
    });
  });

  // Global Keyboard Shortcuts (non-intrusive when typing in inputs)
  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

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
      if (cmdModal && !cmdModal.hidden) setCmdOpen(false);
      else if (briefModal && !briefModal.hidden) setBriefOpen(false);
      else if (document.body.classList.contains('l0-xray')) setInspect(false);
    }
  });

  // 12. Live Browser-Local Crockford-32 Lab Instrument
  const labForm = document.querySelector<HTMLFormElement>('[data-lab-form]');
  const labOutput = document.querySelector<HTMLElement>('[data-lab-output]');
  const labStatus = document.querySelector<HTMLElement>('[data-lab-status]');
  const labMatrix = document.querySelector<SVGGElement>('[data-lab-matrix]');
  const labSerialText = document.querySelector<SVGTextElement>('[data-lab-serial-text]');
  const labSvg = document.querySelector<SVGSVGElement>('[data-lab-label-svg]');
  const labCopy = document.querySelector<HTMLButtonElement>('[data-lab-copy]');
  const labDownload = document.querySelector<HTMLButtonElement>('[data-lab-download]');

  let currentTags: string[] = [];

  function refreshLab(): void {
    if (!labForm) return;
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
  }

  if (labForm) {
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

  // 13. Single-Door Briefing Form Validation & Structured Handoff
  const briefingForm = document.querySelector<HTMLFormElement>('[data-briefing-form]');
  const briefingStatus = document.querySelector<HTMLElement>('[data-briefing-status]');
  if (briefingForm && briefingStatus) {
    briefingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(briefingForm);
      const name = String(data.get('name') || '').trim();
      const org = String(data.get('organization') || '').trim();
      const discipline = String(data.get('discipline') || '').trim();
      const tier = String(data.get('tier') || '').trim();
      const notes = String(data.get('notes') || '').trim();

      const setErr = (field: string, msg: string) => {
        const el = briefingForm.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
        if (el) el.textContent = msg;
      };

      setErr('name', name ? '' : 'enter your name.');
      setErr('organization', org ? '' : 'enter your organization or business name.');
      setErr('notes', notes.length >= 10 ? '' : 'provide at least a brief summary (10+ characters).');

      if (!name || !org || notes.length < 10) {
        briefingStatus.hidden = true;
        return;
      }

      const subject = encodeURIComponent(`L⁰ briefing // ${org.toLowerCase()} (${discipline})`);
      const body = encodeURIComponent(
        `name: ${name}\norganization: ${org}\ndiscipline: ${discipline}\ncontainer: ${tier}\n\nscope summary:\n${notes}`
      );
      const mailtoHref = `mailto:brief@level0labs.com?subject=${subject}&body=${body}`;
      briefingStatus.innerHTML =
        `[brief packaged] zero third-party trackers used. opening your mail client — or <a href="${mailtoHref}" class="underline">click here to dispatch directly to brief@level0labs.com</a>.`;
      briefingStatus.hidden = false;
      window.location.href = mailtoHref;
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMonolith);
} else {
  initMonolith();
}
