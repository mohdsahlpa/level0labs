import { navigate } from 'astro:transitions/client';
import { SITE } from '../data/site';
import { washPolarity } from './liquid-polarity';

let lastFocused: HTMLElement | null = null;

function setBackgroundInert(isInert: boolean): void {
  const main = document.getElementById('main');
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  for (const el of [main, header]) {
    if (!el) continue;
    if (isInert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }
}

export function setBriefOpen(open: boolean): void {
  const modal = document.querySelector<HTMLElement>('[data-brief-modal]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-brief-close]');
  if (!modal) return;

  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    modal.hidden = false;
    modal.removeAttribute('inert');
    setBackgroundInert(true);
    closeBtn?.focus();
  } else {
    modal.hidden = true;
    modal.setAttribute('inert', '');
    setBackgroundInert(false);
    lastFocused?.focus();
    lastFocused = null;
  }
}

export function flipBriefPolarity(): void {
  const sheet = document.querySelector<HTMLElement>('[data-brief-sheet]');
  if (!sheet) return;
  const isChalk = sheet.getAttribute('data-polarity') === 'chalk';
  sheet.setAttribute('data-polarity', isChalk ? 'dark' : 'chalk');
  sheet.classList.toggle('bg-chalk', !isChalk);
  sheet.classList.toggle('text-[#111315]', !isChalk);
  sheet.classList.toggle('border-border-light-strong', !isChalk);
  sheet.classList.toggle('bg-[#17191C]', isChalk);
  sheet.classList.toggle('text-[#EFECE4]', isChalk);
  sheet.classList.toggle('border-[#3E434C]', isChalk);
  sheet.querySelectorAll<HTMLElement>('[data-brief-accent]').forEach((el) => {
    el.classList.toggle('text-oxide-light', !isChalk);
    el.classList.toggle('text-[#D06B4D]', isChalk);
  });
}

export function setCmdOpen(open: boolean): void {
  const modal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const output = document.querySelector<HTMLElement>('[data-cmd-output]');
  const actions = document.querySelectorAll<HTMLButtonElement>('[data-cmd-action]');
  if (!modal) return;

  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    modal.hidden = false;
    modal.removeAttribute('inert');
    setBackgroundInert(true);
    if (input) {
      input.value = '';
      input.focus();
    }
    if (output) output.hidden = true;
    actions.forEach((btn) => {
      btn.hidden = false;
    });
  } else {
    modal.hidden = true;
    modal.setAttribute('inert', '');
    setBackgroundInert(false);
    lastFocused?.focus();
    lastFocused = null;
  }
}

export function setMobileMenu(
  open: boolean,
  restoreFocus = false,
  onScrollLock?: (locked: boolean) => void
): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  if (!toggle || !drawer) return;

  toggle.setAttribute('aria-expanded', String(open));
  drawer.setAttribute('data-state', open ? 'open' : 'closed');
  drawer.setAttribute('aria-hidden', String(!open));

  if (open) {
    drawer.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    onScrollLock?.(true);
    drawer.querySelector<HTMLElement>('a, button')?.focus();
  } else {
    drawer.setAttribute('inert', '');
    document.body.style.overflow = '';
    onScrollLock?.(false);
    if (restoreFocus) toggle.focus();
  }
}

function readCapacityJson(): string {
  try {
    return JSON.stringify(JSON.parse(document.body.getAttribute('data-capacity') || '{}'), null, 2);
  } catch {
    return '{}';
  }
}

function executeCommand(action: string, output: HTMLElement | null): void {
  if (action.startsWith('ext:')) {
    setCmdOpen(false);
    return;
  }
  if (action.startsWith('route:')) {
    setCmdOpen(false);
    navigate(action.slice(6));
    return;
  }
  if (action === 'polarity') {
    setCmdOpen(false);
    washPolarity();
    return;
  }
  if (action === 'brief') {
    setCmdOpen(false);
    setBriefOpen(true);
    return;
  }
  if (!output) return;
  if (action === 'capacity') {
    output.textContent = readCapacityJson();
    output.hidden = false;
  } else if (action === 'whoami') {
    output.textContent =
      `${SITE.principal.name} · ${SITE.principal.title}, ${SITE.name}\n` +
      `archetype: signed architecture (solo-principal lab)\n` +
      `location: ${SITE.principal.city}, ${SITE.principal.region}, in (${SITE.principal.coordinates}) · global remote\n` +
      `motto: ${SITE.motto}`;
    output.hidden = false;
  } else if (action === 'copy-email') {
    navigator.clipboard?.writeText(SITE.email).catch(() => {});
    output.textContent = `[copied] ${SITE.email}`;
    output.hidden = false;
  }
}

function bindCommandPalette(): void {
  const modal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const output = document.querySelector<HTMLElement>('[data-cmd-output]');
  const actions = Array.from(document.querySelectorAll<HTMLElement>('[data-cmd-action]'));

  document.querySelectorAll<HTMLButtonElement>('[data-cmd-open]').forEach((btn) => {
    btn.addEventListener('click', () => setCmdOpen(true));
  });
  document
    .querySelector<HTMLButtonElement>('[data-cmd-close]')
    ?.addEventListener('click', () => setCmdOpen(false));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) setCmdOpen(false);
  });

  input?.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    if (output) output.hidden = true;
    actions.forEach((btn) => {
      btn.hidden = !btn.textContent?.toLowerCase().includes(query);
    });
  });

  modal?.addEventListener('keydown', (e) => {
    const visible = actions.filter((btn) => !btn.hidden);
    if (!visible.length) return;
    const currentIndex = visible.indexOf(document.activeElement as HTMLElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      visible[(currentIndex + 1) % visible.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      visible[(currentIndex - 1 + visible.length) % visible.length].focus();
    } else if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      visible[0].click();
    }
  });

  actions.forEach((btn) => {
    btn.addEventListener('click', () =>
      executeCommand(btn.getAttribute('data-cmd-action') || '', output)
    );
  });
}

export function initOverlays(onScrollLock?: (locked: boolean) => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-polarity-wash]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const ox = e.clientX > 0 ? e.clientX : rect.left + rect.width / 2;
      const oy = e.clientY > 0 ? e.clientY : rect.top + rect.height / 2;
      washPolarity(ox, oy);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-brief-open]').forEach((btn) => {
    btn.addEventListener('click', () => setBriefOpen(true));
  });
  document
    .querySelector<HTMLButtonElement>('[data-brief-close]')
    ?.addEventListener('click', () => setBriefOpen(false));
  document
    .querySelector<HTMLButtonElement>('[data-polarity-toggle]')
    ?.addEventListener('click', flipBriefPolarity);
  const briefModal = document.querySelector<HTMLElement>('[data-brief-modal]');
  briefModal?.addEventListener('click', (e) => {
    if (e.target === briefModal) setBriefOpen(false);
  });

  const mobileToggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen, isOpen, onScrollLock);
    });
    mobileDrawer.querySelectorAll<HTMLElement>('[data-mobile-nav-link]').forEach((item) => {
      item.addEventListener('click', () => setMobileMenu(false, false, onScrollLock));
    });
  }

  bindCommandPalette();
}

export function resetOverlays(onScrollLock?: (locked: boolean) => void): void {
  setMobileMenu(false, false, onScrollLock);
  setBackgroundInert(false);
  lastFocused = null;
}
