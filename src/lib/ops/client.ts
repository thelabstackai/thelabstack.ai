/**
 * Shared browser helpers for the DevOps tools: syntax-highlighted output, copy and download.
 * Highlighting uses Prism with only the grammars these tools produce.
 */
import Prism, { register } from '../prism';
import yaml from 'prismjs/components/prism-yaml.min.js?raw';
import nginx from 'prismjs/components/prism-nginx.min.js?raw';
import bash from 'prismjs/components/prism-bash.min.js?raw';

register(['yaml', yaml], ['nginx', nginx], ['bash', bash]);
import { copyText, saveBlob } from '../dev-tools/client';

/** Render code into a <code> element with Prism token spans. */
export function show(el: HTMLElement, code: string, lang: 'yaml' | 'nginx' | 'bash') {
  el.innerHTML = Prism.highlight(code, Prism.languages[lang], lang);
  el.dataset.raw = code;
}

/** Wire [data-copy-code=id] and [data-download=id] buttons to the raw text of an output element. */
export function wireOutput(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-copy-code]').forEach((b) =>
    b.addEventListener('click', () => copyText(document.getElementById(b.dataset.copyCode!)?.dataset.raw ?? '', b)),
  );
  root.querySelectorAll<HTMLElement>('[data-download]').forEach((b) =>
    b.addEventListener('click', () => {
      const el = document.getElementById(b.dataset.download!);
      const input = b.dataset.filename ? (document.getElementById(b.dataset.filename) as HTMLInputElement | null) : null;
      const name = input?.value.trim() || b.dataset.name || 'download.txt';
      saveBlob(new Blob([el?.dataset.raw ?? ''], { type: 'text/plain' }), name);
    }),
  );
}

/** Lines "KEY=value" (or "KEY: value") → ordered pairs. Blank lines and # comments are skipped. */
export function parsePairs(text: string): [string, string][] {
  const out: [string, string][] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^([^=:\s]+)\s*[=:]\s?(.*)$/);
    if (m) out.push([m[1], m[2].trim()]);
    else out.push([line, '']);
  }
  return out;
}

/** Non-empty trimmed lines. */
export const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

/** Show a list of warnings/errors under a generator. kind decides the colour. */
export function notes(el: HTMLElement, items: { kind: 'err' | 'warn' | 'ok'; text: string }[]) {
  el.innerHTML = items.map((i) => `<li class="op-${i.kind}">${i.text}</li>`).join('');
  el.hidden = !items.length;
}
