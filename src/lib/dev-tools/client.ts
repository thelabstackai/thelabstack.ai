/** Small browser helpers shared by the developer tools under /tools/dev/. */

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

export const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function debounce<A extends unknown[]>(fn: (...a: A) => void, ms = 150) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/** Copy text and flash the button as confirmation. */
export async function copyText(text: string, btn?: HTMLElement | null) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  if (btn) {
    const old = btn.textContent;
    btn.classList.add('done');
    btn.textContent = 'Copied';
    setTimeout(() => {
      btn.classList.remove('done');
      btn.textContent = old;
    }, 1200);
  }
}

/** Wire every [data-copy="<id>"] button to copy that element's value or text. */
export function wireCopy(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-copy]').forEach((b) => {
    b.addEventListener('click', () => {
      const el = document.getElementById(b.dataset.copy!) as HTMLInputElement | HTMLTextAreaElement | null;
      const text = el ? ('value' in el && typeof el.value === 'string' ? el.value : el.textContent ?? '') : '';
      if (text) void copyText(text, b);
    });
  });
}

/** A segmented control: buttons inside `el` with data-value; returns get(), and calls onChange on click. */
export function segmented(el: HTMLElement, onChange: (v: string) => void) {
  const btns = [...el.querySelectorAll<HTMLButtonElement>('button[data-value]')];
  const set = (v: string) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      set(b.dataset.value!);
      onChange(b.dataset.value!);
    }),
  );
  return {
    get: () => btns.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value ?? btns[0]!.dataset.value!,
    set,
  };
}

/** Show a message in a .dt-msg box. kind: '' (neutral), 'ok' or 'err'. */
export function message(el: HTMLElement, kind: '' | 'ok' | 'err', html: string) {
  el.className = `dt-msg${kind ? ' ' + kind : ''}`;
  el.innerHTML = html;
}

/** 1-based line and column of a character offset. */
export function lineCol(text: string, offset: number) {
  const before = text.slice(0, offset);
  const line = before.split('\n').length;
  return { line, col: offset - before.lastIndexOf('\n') };
}

/** Select a range in a textarea and scroll it into view, so the user lands on an error. */
export function selectAt(ta: HTMLTextAreaElement, offset: number, length = 1) {
  ta.focus();
  ta.setSelectionRange(offset, Math.min(ta.value.length, offset + length));
}

/* UTF-8 safe Base64 */
export function bytesToB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function b64ToBytes(b64: string): Uint8Array {
  let s = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (/[^A-Za-z0-9+/=]/.test(s)) throw new Error('This is not valid Base64: it contains characters outside A–Z, a–z, 0–9, + / (or - _) and =.');
  s = s.replace(/=+$/, '');
  if (s.length % 4 === 1) throw new Error('This is not valid Base64: its length is wrong (a character may be missing).');
  s += '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export const toUrlSafe = (b64: string) => b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export const size = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`;
