/**
 * Browser helpers shared by the PDF tools. The PDF engines are loaded as classic scripts by PdfToolLayout:
 * pdf-lib → window.PDFLib (writes PDFs), PDF.js → window.pdfjsLib (reads and renders pages).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

export function pdfLib(): Any {
  return (window as Any).PDFLib ?? null;
}

export function pdfjs(): Any {
  const lib = (window as Any).pdfjsLib ?? null;
  if (lib && !lib.GlobalWorkerOptions.workerSrc) {
    const worker = document.querySelector<HTMLElement>('[data-pdf-worker]')?.dataset.pdfWorker;
    if (worker) lib.GlobalWorkerOptions.workerSrc = worker;
  }
  return lib;
}

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} missing`);
  return el as T;
}

export const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const size = (n: number) =>
  n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(n < 10 * 1048576 ? 2 : 1)} MB`;

export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
export const isImage = (f: File) => f.type.startsWith('image/') || /\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i.test(f.name);

/** Yield to the browser so the page stays responsive during long loops. */
export const tick = () => new Promise<void>((r) => setTimeout(r));

export function statusLine(el: HTMLElement) {
  return (text: string, err = false) => {
    el.textContent = text;
    el.classList.toggle('err', err);
  };
}

export function progressBar(el: HTMLElement) {
  const bar = el.firstElementChild as HTMLElement;
  return (fraction: number | null) => {
    el.hidden = fraction === null;
    if (fraction !== null) bar.style.width = `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%`;
  };
}

/** Drop zone + file picker. Files can be dropped anywhere on the page. */
export function setupDrop(drop: HTMLElement, input: HTMLInputElement, onFiles: (files: File[]) => void) {
  const hasFiles = (e: DragEvent) => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  let depth = 0;
  document.addEventListener('dragenter', (e) => { if (hasFiles(e)) { depth++; drop.classList.add('over'); } });
  document.addEventListener('dragleave', (e) => { if (hasFiles(e) && --depth <= 0) { depth = 0; drop.classList.remove('over'); } });
  document.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  document.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0;
    drop.classList.remove('over');
    onFiles([...e.dataTransfer!.files]);
  });
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { onFiles([...(input.files ?? [])]); input.value = ''; });
}

/** Render a PDF.js page into a canvas `cssWidth` CSS pixels wide (sharp on high-DPI screens). */
export async function renderPage(page: Any, cssWidth: number, maxDpr = 2): Promise<HTMLCanvasElement> {
  const v1 = page.getViewport({ scale: 1 });
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const s = cssWidth / v1.width;
  const v = page.getViewport({ scale: s * dpr });
  const c = document.createElement('canvas');
  c.width = Math.round(v.width);
  c.height = Math.round(v.height);
  c.style.width = `${Math.round(v1.width * s)}px`;
  await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
  return c;
}

/** Render a page at an exact scale (1 = 72 DPI) onto a white background, for exports. */
export async function renderAtScale(page: Any, scale: number): Promise<HTMLCanvasElement> {
  const v = page.getViewport({ scale });
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(v.width));
  c.height = Math.max(1, Math.round(v.height));
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: v }).promise;
  return c;
}

export function canvasBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), type, quality));
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** File name without extension, safe for downloads. */
export function stem(name: string) {
  return name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '').trim() || 'document';
}

/**
 * Parse "1-3, 5, 8-" into sorted unique 1-based page numbers within 1…max.
 * Returns an error message string for bad input.
 */
export function parseRanges(text: string, max: number): number[] | string {
  const out = new Set<number>();
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (!parts.length) return 'Type the pages you want, for example 1-3, 5.';
  for (const p of parts) {
    const m = /^(\d*)\s*[-–]\s*(\d*)$/.exec(p);
    let a: number;
    let b: number;
    if (m) {
      a = m[1] ? +m[1] : 1;
      b = m[2] ? +m[2] : max;
    } else if (/^\d+$/.test(p)) {
      a = b = +p;
    } else {
      return `“${p}” isn’t a page number or range.`;
    }
    if (a < 1 || b < 1 || a > max || b > max) return `This PDF has pages 1 to ${max}; “${p}” is outside that.`;
    if (a > b) [a, b] = [b, a];
    for (let i = a; i <= b; i++) out.add(i);
  }
  return [...out].sort((x, y) => x - y);
}

/** Compact "1-3, 5, 7-9" description of sorted page numbers. */
export function formatRanges(pages: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i]!;
    let end = start;
    while (pages[i + 1] === end + 1) { end++; i++; }
    out.push(start === end ? `${start}` : `${start}-${end}`);
  }
  return out.join(', ');
}

export const ICON = {
  check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rotate: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 9A5.5 5.5 0 1 1 13 4.4M13 1.5v3h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  remove: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

export const DROP_ART =
  '<svg viewBox="0 0 72 72" aria-hidden="true"><rect x="14" y="10" width="34" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".35" transform="rotate(-8 31 32)"/><rect x="22" y="16" width="34" height="44" rx="3" fill="var(--pt-panel)" stroke="currentColor" stroke-width="2.5"/><path d="M39 46V28m-7 7 7-7 7 7" fill="none" stroke="var(--pt-acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Open a PDF with PDF.js. Throws a friendly Error for encrypted or damaged files. */
export async function openPdf(bytes: Uint8Array): Promise<Any> {
  const lib = pdfjs();
  if (!lib) throw new Error('The PDF engine didn’t load. Check your connection and reload the page.');
  try {
    return await lib.getDocument({ data: bytes, isEvalSupported: false }).promise;
  } catch (e: Any) {
    if (e?.name === 'PasswordException') throw new Error('This PDF is password-protected. Remove the password first, then try again.');
    throw new Error('This file couldn’t be read as a PDF. It may be damaged.');
  }
}
