const CROCKFORD_ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz';
const CROCKFORD_CHECK = '0123456789abcdefghjkmnpqrstvwxyz*~$=u';
const SVG_NS = 'http://www.w3.org/2000/svg';

const MATRIX_CELLS = 11;
const MATRIX_SIZE = 128;
const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;
const MIX_PRIME = 2654435761;
const DEFAULT_PREFIX = 'sifl';
const FALLBACK_PREFIX = 'l0';
const DEFAULT_START = 1042;
const MAX_START = 999999;
const DEFAULT_COUNT = 5;
const MAX_COUNT = 12;

function encodeCrockford32(value: number, width = 6): string {
  let remaining = Math.max(0, Math.floor(value));
  let output = '';
  do {
    output = CROCKFORD_ALPHABET[remaining % 32] + output;
    remaining = Math.floor(remaining / 32);
  } while (remaining > 0);
  return output.padStart(width, '0');
}

function buildCrockfordTag(prefix: string, sequence: number): string {
  const cleanPrefix = (prefix.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || FALLBACK_PREFIX).slice(0, 6);
  const body = encodeCrockford32(sequence, 6);
  const check = CROCKFORD_CHECK[sequence % 37];
  return `${cleanPrefix}-${body}-${check}`;
}

function hashSerial(serial: string): number {
  let hash = FNV_OFFSET;
  for (let i = 0; i < serial.length; i++) {
    hash ^= serial.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash;
}

function isFinderCell(row: number, col: number): boolean {
  return (
    (row < 3 && col < 3) ||
    (row < 3 && col >= MATRIX_CELLS - 3) ||
    (row >= MATRIX_CELLS - 3 && col < 3)
  );
}

function isCellFilled(row: number, col: number, hash: number): boolean {
  if (isFinderCell(row, col)) {
    const lr = row < 3 ? row : row - (MATRIX_CELLS - 3);
    const lc = col < 3 ? col : col - (MATRIX_CELLS - 3);
    return lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
  }
  const bitIndex = (row * MATRIX_CELLS + col) % 31;
  const mixed = Math.imul(hash ^ (row * 31 + col * 17), MIX_PRIME) >>> 0;
  return ((mixed >>> bitIndex) & 1) === 1;
}

function renderMatrixNodes(container: SVGGElement, serial: string): void {
  const cellSize = MATRIX_SIZE / MATRIX_CELLS;
  const hash = hashSerial(serial);
  const fragment = document.createDocumentFragment();

  for (let row = 0; row < MATRIX_CELLS; row++) {
    for (let col = 0; col < MATRIX_CELLS; col++) {
      if (!isCellFilled(row, col, hash)) continue;
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', (col * cellSize).toFixed(2));
      rect.setAttribute('y', (row * cellSize).toFixed(2));
      rect.setAttribute('width', (cellSize + 0.2).toFixed(2));
      rect.setAttribute('height', (cellSize + 0.2).toFixed(2));
      rect.setAttribute('fill', '#111315');
      fragment.appendChild(rect);
    }
  }
  container.replaceChildren(fragment);
}

function clampInteger(raw: number, fallback: number, min: number, max: number): number {
  return Number.isFinite(raw) ? Math.max(min, Math.min(max, Math.floor(raw))) : fallback;
}

export function initCrockfordLab(): void {
  const form = document.querySelector<HTMLFormElement>('[data-lab-form]');
  if (!form) return;

  const output = document.querySelector<HTMLElement>('[data-lab-output]');
  const status = document.querySelector<HTMLElement>('[data-lab-status]');
  const matrix = document.querySelector<SVGGElement>('[data-lab-matrix]');
  const serialText = document.querySelector<SVGTextElement>('[data-lab-serial-text]');
  const svgEl = document.querySelector<SVGSVGElement>('[data-lab-label-svg]');
  const copyBtn = document.querySelector<HTMLButtonElement>('[data-lab-copy]');
  const downloadBtn = document.querySelector<HTMLButtonElement>('[data-lab-download]');
  let tags: string[] = [];

  const refresh = () => {
    const prefix = (form.elements.namedItem('prefix') as HTMLInputElement)?.value || DEFAULT_PREFIX;
    const start = clampInteger(
      Number((form.elements.namedItem('start') as HTMLInputElement)?.value || DEFAULT_START),
      DEFAULT_START,
      1,
      MAX_START
    );
    const count = clampInteger(
      Number((form.elements.namedItem('count') as HTMLInputElement)?.value || DEFAULT_COUNT),
      DEFAULT_COUNT,
      1,
      MAX_COUNT
    );

    tags = Array.from({ length: count }, (_, i) => buildCrockfordTag(prefix, start + i));
    if (output) output.textContent = tags.join('\n');
    if (matrix) renderMatrixNodes(matrix, tags[0]);
    if (serialText) serialText.textContent = tags[0];
    if (status) status.textContent = `${count} tags · client-side`;
  };

  refresh();
  form.addEventListener('input', refresh);

  copyBtn?.addEventListener('click', () => {
    const csv = ['sequence,crockford_tag', ...tags.map((tag, i) => `${i + 1},${tag}`)].join('\n');
    navigator.clipboard?.writeText(csv).catch(() => {});
    if (status) status.textContent = 'copied csv to clipboard';
  });

  downloadBtn?.addEventListener('click', () => {
    if (!svgEl || !tags[0]) return;
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tags[0]}-label.svg`;
    link.click();
    URL.revokeObjectURL(url);
    if (status) status.textContent = `exported ${tags[0]}.svg`;
  });
}
