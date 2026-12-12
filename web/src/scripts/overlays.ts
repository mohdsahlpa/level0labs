import { navigate } from 'astro:transitions/client';
import { SITE } from '../data/site';
import { washPolarity } from './liquid-polarity';

export interface OverlayHooks {
  onLockChange?: (locked: boolean) => void;
  onScrollToHash?: (hash: string) => boolean;
}

let lastFocused: HTMLElement | null = null;
let activeHooks: OverlayHooks = {};
let copyResetTimer = 0;

function setBackgroundInert(isInert: boolean): void {
  const main = document.getElementById('main');
  if (!main) return;
  if (isInert) main.setAttribute('inert', '');
  else main.removeAttribute('inert');
}

function resetCopyHint(): void {
  if (copyResetTimer) {
    window.clearTimeout(copyResetTimer);
    copyResetTimer = 0;
  }
  const hint = document.querySelector<HTMLElement>('[data-cmd-copy-hint]');
  if (hint) {
    hint.textContent = SITE.email;
    hint.classList.remove('text-status-deployed');
    hint.classList.add('text-ink-dark-muted');
  }
}

export function setCmdOpen(open: boolean): void {
  const modal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const emptyEl = document.querySelector<HTMLElement>('[data-cmd-empty]');
  const actions = document.querySelectorAll<HTMLElement>('[data-cmd-action]');
  if (!modal) return;

  if (open) {
    lastFocused = document.activeElement as HTMLElement | null;
    resetCopyHint();
    modal.hidden = false;
    modal.removeAttribute('inert');
    setBackgroundInert(true);
    document.body.style.overflow = 'hidden';
    activeHooks.onLockChange?.(true);
    if (input) {
      input.value = '';
      input.focus();
    }
    if (emptyEl) emptyEl.hidden = true;
    actions.forEach((btn) => {
      btn.hidden = false;
    });
  } else {
    modal.hidden = true;
    modal.setAttribute('inert', '');
    setBackgroundInert(false);
    document.body.style.overflow = '';
    activeHooks.onLockChange?.(false);
    lastFocused?.focus();
    lastFocused = null;
  }
}

function executeCommand(action: string): void {
  if (action.startsWith('ext:')) {
    setCmdOpen(false);
    return;
  }
  if (action.startsWith('route:')) {
    const dest = action.slice(6);
    setCmdOpen(false);
    if (dest.startsWith('/#') && activeHooks.onScrollToHash?.(dest.slice(1))) {
      return;
    }
    navigate(dest);
    return;
  }
  if (action === 'polarity') {
    setCmdOpen(false);
    washPolarity();
    return;
  }
  if (action === 'copy-email') {
    navigator.clipboard?.writeText(SITE.email).catch(() => {});
    const hint = document.querySelector<HTMLElement>('[data-cmd-copy-hint]');
    if (hint) {
      hint.textContent = 'copied';
      hint.classList.remove('text-ink-dark-muted');
      hint.classList.add('text-status-deployed');
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        resetCopyHint();
      }, 1800);
    }
  }
}

function bindCommandPalette(): void {
  const modal = document.querySelector<HTMLElement>('[data-cmd-modal]');
  const input = document.querySelector<HTMLInputElement>('[data-cmd-input]');
  const emptyEl = document.querySelector<HTMLElement>('[data-cmd-empty]');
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
    let visibleCount = 0;
    actions.forEach((btn) => {
      const match = Boolean(btn.textContent?.toLowerCase().includes(query));
      btn.hidden = !match;
      if (match) visibleCount++;
    });
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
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
    btn.addEventListener('click', () => executeCommand(btn.getAttribute('data-cmd-action') || ''));
  });
}

export function initOverlays(hooks: OverlayHooks = {}): void {
  activeHooks = hooks;

  document.querySelectorAll<HTMLButtonElement>('[data-polarity-wash]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const ox = e.clientX > 0 ? e.clientX : rect.left + rect.width / 2;
      const oy = e.clientY > 0 ? e.clientY : rect.top + rect.height / 2;
      washPolarity(ox, oy);
    });
  });

  bindCommandPalette();
}

export function resetOverlays(): void {
  if (copyResetTimer) {
    window.clearTimeout(copyResetTimer);
    copyResetTimer = 0;
  }
  document.body.style.overflow = '';
  activeHooks.onLockChange?.(false);
  setBackgroundInert(false);
  lastFocused = null;
}
