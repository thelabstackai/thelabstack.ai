/**
 * Small, predictable YAML writer for the DevOps generators. Unlike a general serializer it lets a caller
 * force double quotes (Q) — e.g. Compose ports like "8080:80", which YAML 1.1 parsers can misread —
 * and it keeps key order exactly as given. Keys whose value is undefined are skipped.
 */
export class Q { constructor(public v: string) {} }
/** A comment line placed above a key in a mapping: { [comment('…')]: … } is awkward, so use Commented. */
export class Commented { constructor(public note: string, public value: YamlValue) {} }

export type YamlValue = string | number | boolean | null | undefined | Q | Commented | YamlValue[] | { [k: string]: YamlValue };

const RESERVED = /^(?:true|false|yes|no|on|off|y|n|null|~)$/i;
const NUMERIC = /^[-+]?(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$|^0x[0-9a-f]+$|^0o[0-7]+$|^[-+]?\.(?:inf|nan)$/i;

export function needsQuote(s: string): boolean {
  return (
    s === '' || RESERVED.test(s) || NUMERIC.test(s) || /^\s|\s$/.test(s) || /^[-?:,[\]{}#&*!|>'"%@`]/.test(s) ||
    /:\s|:$|\s#|[\u0000-\u001f]/.test(s) || /^\d+:\d+/.test(s)
  );
}

const scalar = (v: string | number | boolean | null | Q): string => {
  if (v instanceof Q) return JSON.stringify(v.v);
  if (v === null) return 'null';
  if (typeof v !== 'string') return String(v);
  return needsQuote(v) ? JSON.stringify(v) : v;
};
const key = (k: string) => (needsQuote(k) ? JSON.stringify(k) : k);
const isScalar = (v: YamlValue): v is string | number | boolean | null | Q =>
  v === null || v instanceof Q || ['string', 'number', 'boolean'].includes(typeof v);
const isMultiline = (v: YamlValue): v is string => typeof v === 'string' && v.includes('\n');

function block(v: string, pad: string): string {
  const chomp = v.endsWith('\n') ? '|' : '|-';
  const body = v.replace(/\n$/, '').split('\n').map((l) => (l ? pad + l : '')).join('\n');
  return `${chomp}\n${body}`;
}

function emitMap(obj: { [k: string]: YamlValue }, indent: number): string[] {
  const pad = ' '.repeat(indent);
  const out: string[] = [];
  for (const [k, raw] of Object.entries(obj)) {
    let v = raw;
    if (v === undefined) continue;
    if (v instanceof Commented) { out.push(...v.note.split('\n').map((l) => `${pad}# ${l}`)); v = v.value; }
    if (v === undefined) continue;
    if (isMultiline(v)) out.push(`${pad}${key(k)}: ${block(v, pad + '  ')}`);
    else if (isScalar(v)) out.push(`${pad}${key(k)}: ${scalar(v)}`);
    else if (v instanceof Commented) out.push(...emitMap({ [k]: v.value }, indent));
    else if (Array.isArray(v)) {
      if (!v.length) out.push(`${pad}${key(k)}: []`);
      else out.push(`${pad}${key(k)}:`, ...emitSeq(v, indent + 2));
    } else {
      const entries = Object.entries(v).filter(([, x]) => x !== undefined);
      if (!entries.length) out.push(`${pad}${key(k)}: {}`);
      else out.push(`${pad}${key(k)}:`, ...emitMap(v, indent + 2));
    }
  }
  return out;
}

function emitSeq(arr: YamlValue[], indent: number): string[] {
  const pad = ' '.repeat(indent);
  const out: string[] = [];
  for (const item of arr) {
    if (item === undefined) continue;
    if (isMultiline(item)) out.push(`${pad}- ${block(item, pad + '  ')}`);
    else if (isScalar(item)) out.push(`${pad}- ${scalar(item)}`);
    else if (Array.isArray(item)) out.push(`${pad}-`, ...emitSeq(item, indent + 2));
    else if (item instanceof Commented) out.push(`${pad}# ${item.note}`, ...emitSeq([item.value], indent));
    else {
      const lines = emitMap(item, indent + 2);
      if (!lines.length) out.push(`${pad}- {}`);
      else out.push(pad + '- ' + lines[0].slice(indent + 2), ...lines.slice(1));
    }
  }
  return out;
}

/** Serialize a mapping (the usual top level) to YAML text ending in a newline. */
export function toYaml(doc: { [k: string]: YamlValue }): string {
  return emitMap(doc, 0).join('\n') + '\n';
}
