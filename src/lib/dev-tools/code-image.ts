/**
 * Code to Image: turns source code into a styled picture (window frame, syntax colours, background).
 * One layout ("scene") feeds both renderers, so the canvas preview, the PNG and the SVG always match.
 * Highlighting is Prism's tokenizer; colours come from the THEMES palettes below. Runs in the browser only.
 */
import Prism, { register } from '../prism';
import l_markup_templating from 'prismjs/components/prism-markup-templating.min.js?raw';
import l_typescript from 'prismjs/components/prism-typescript.min.js?raw';
import l_jsx from 'prismjs/components/prism-jsx.min.js?raw';
import l_tsx from 'prismjs/components/prism-tsx.min.js?raw';
import l_python from 'prismjs/components/prism-python.min.js?raw';
import l_java from 'prismjs/components/prism-java.min.js?raw';
import l_c from 'prismjs/components/prism-c.min.js?raw';
import l_cpp from 'prismjs/components/prism-cpp.min.js?raw';
import l_csharp from 'prismjs/components/prism-csharp.min.js?raw';
import l_go from 'prismjs/components/prism-go.min.js?raw';
import l_rust from 'prismjs/components/prism-rust.min.js?raw';
import l_php from 'prismjs/components/prism-php.min.js?raw';
import l_ruby from 'prismjs/components/prism-ruby.min.js?raw';
import l_kotlin from 'prismjs/components/prism-kotlin.min.js?raw';
import l_swift from 'prismjs/components/prism-swift.min.js?raw';
import l_dart from 'prismjs/components/prism-dart.min.js?raw';
import l_sql from 'prismjs/components/prism-sql.min.js?raw';
import l_scss from 'prismjs/components/prism-scss.min.js?raw';
import l_json from 'prismjs/components/prism-json.min.js?raw';
import l_yaml from 'prismjs/components/prism-yaml.min.js?raw';
import l_toml from 'prismjs/components/prism-toml.min.js?raw';
import l_markdown from 'prismjs/components/prism-markdown.min.js?raw';
import l_bash from 'prismjs/components/prism-bash.min.js?raw';
import l_powershell from 'prismjs/components/prism-powershell.min.js?raw';
import l_docker from 'prismjs/components/prism-docker.min.js?raw';
import l_graphql from 'prismjs/components/prism-graphql.min.js?raw';
import l_lua from 'prismjs/components/prism-lua.min.js?raw';
import l_r from 'prismjs/components/prism-r.min.js?raw';
import l_diff from 'prismjs/components/prism-diff.min.js?raw';
import l_nginx from 'prismjs/components/prism-nginx.min.js?raw';
import l_hcl from 'prismjs/components/prism-hcl.min.js?raw';
import l_ini from 'prismjs/components/prism-ini.min.js?raw';

register(
  ['markup-templating', l_markup_templating],
  ['typescript', l_typescript],
  ['jsx', l_jsx],
  ['tsx', l_tsx],
  ['python', l_python],
  ['java', l_java],
  ['c', l_c],
  ['cpp', l_cpp],
  ['csharp', l_csharp],
  ['go', l_go],
  ['rust', l_rust],
  ['php', l_php],
  ['ruby', l_ruby],
  ['kotlin', l_kotlin],
  ['swift', l_swift],
  ['dart', l_dart],
  ['sql', l_sql],
  ['scss', l_scss],
  ['json', l_json],
  ['yaml', l_yaml],
  ['toml', l_toml],
  ['markdown', l_markdown],
  ['bash', l_bash],
  ['powershell', l_powershell],
  ['docker', l_docker],
  ['graphql', l_graphql],
  ['lua', l_lua],
  ['r', l_r],
  ['diff', l_diff],
  ['nginx', l_nginx],
  ['hcl', l_hcl],
  ['ini', l_ini],
);

import jb400 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2?url';
import jb700 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2?url';
import jb400i from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-italic.woff2?url';
import fc400 from '@fontsource/fira-code/files/fira-code-latin-400-normal.woff2?url';
import fc700 from '@fontsource/fira-code/files/fira-code-latin-700-normal.woff2?url';

/* ---------- languages ---------- */

/** [label, Prism grammar id, file extensions] */
export const LANGUAGES: [string, string, string[]][] = [
  ['JavaScript', 'javascript', ['js', 'mjs', 'cjs']],
  ['TypeScript', 'typescript', ['ts', 'mts', 'cts']],
  ['JSX', 'jsx', ['jsx']],
  ['TSX', 'tsx', ['tsx']],
  ['Python', 'python', ['py', 'pyw']],
  ['Java', 'java', ['java']],
  ['C', 'c', ['c', 'h']],
  ['C++', 'cpp', ['cpp', 'cc', 'cxx', 'hpp', 'hh']],
  ['C#', 'csharp', ['cs']],
  ['Go', 'go', ['go']],
  ['Rust', 'rust', ['rs']],
  ['PHP', 'php', ['php']],
  ['Ruby', 'ruby', ['rb']],
  ['Kotlin', 'kotlin', ['kt', 'kts']],
  ['Swift', 'swift', ['swift']],
  ['Dart', 'dart', ['dart']],
  ['SQL', 'sql', ['sql']],
  ['HTML / XML', 'markup', ['html', 'htm', 'xml', 'svg', 'vue']],
  ['CSS', 'css', ['css']],
  ['SCSS', 'scss', ['scss']],
  ['JSON', 'json', ['json']],
  ['YAML', 'yaml', ['yml', 'yaml']],
  ['TOML', 'toml', ['toml']],
  ['Markdown', 'markdown', ['md', 'markdown']],
  ['Bash / Shell', 'bash', ['sh', 'bash', 'zsh']],
  ['PowerShell', 'powershell', ['ps1']],
  ['Dockerfile', 'docker', ['dockerfile']],
  ['GraphQL', 'graphql', ['graphql', 'gql']],
  ['Lua', 'lua', ['lua']],
  ['R', 'r', ['r']],
  ['Diff', 'diff', ['diff', 'patch']],
  ['Nginx', 'nginx', ['conf']],
  ['Terraform (HCL)', 'hcl', ['tf', 'hcl']],
  ['INI', 'ini', ['ini', 'cfg']],
  ['Plain text', 'text', ['txt']],
];

export function languageForFile(name: string): string | null {
  const lower = name.toLowerCase();
  if (lower === 'dockerfile' || lower.endsWith('.dockerfile')) return 'docker';
  const ext = lower.split('.').pop() ?? '';
  return LANGUAGES.find(([, , exts]) => exts.includes(ext))?.[1] ?? null;
}

/* ---------- themes ---------- */

type Slot =
  | 'comment' | 'keyword' | 'string' | 'number' | 'function' | 'className' | 'operator' | 'punctuation'
  | 'property' | 'tag' | 'attrName' | 'variable' | 'regex' | 'builtin' | 'inserted' | 'deleted';

export interface Theme { name: string; light?: boolean; bg: string; fg: string; colors: Record<Slot, string> }

const t = (name: string, bg: string, fg: string, c: string, light = false): Theme => {
  // c: comment keyword string number function className operator punctuation property tag attrName variable regex builtin inserted deleted
  const v = c.trim().split(/\s+/);
  const slots: Slot[] = ['comment', 'keyword', 'string', 'number', 'function', 'className', 'operator', 'punctuation', 'property', 'tag', 'attrName', 'variable', 'regex', 'builtin', 'inserted', 'deleted'];
  return { name, light, bg, fg, colors: Object.fromEntries(slots.map((s, i) => [s, v[i]])) as Record<Slot, string> };
};

/** Colour values follow each editor theme's published palette. */
export const THEMES: Record<string, Theme> = {
  labstack: t('TheLabStack', '#160b10', '#f4e9ec', '#7d6570 #ff4d6d #ffb38a #ffd166 #ff8fab #f7a8c4 #ff4d6d #c9b3bb #ff9eb5 #ff4d6d #ffb38a #f4e9ec #ffd166 #ffb38a #7ee2a8 #ff6b81'),
  dracula: t('Dracula', '#282a36', '#f8f8f2', '#6272a4 #ff79c6 #f1fa8c #bd93f9 #50fa7b #8be9fd #ff79c6 #f8f8f2 #8be9fd #ff79c6 #50fa7b #f8f8f2 #f1fa8c #8be9fd #50fa7b #ff5555'),
  onedark: t('One Dark', '#282c34', '#abb2bf', '#5c6370 #c678dd #98c379 #d19a66 #61afef #e5c07b #56b6c2 #abb2bf #e06c75 #e06c75 #d19a66 #e06c75 #56b6c2 #e5c07b #98c379 #e06c75'),
  nord: t('Nord', '#2e3440', '#d8dee9', '#616e88 #81a1c1 #a3be8c #b48ead #88c0d0 #8fbcbb #81a1c1 #eceff4 #8fbcbb #81a1c1 #8fbcbb #d8dee9 #ebcb8b #8fbcbb #a3be8c #bf616a'),
  monokai: t('Monokai', '#272822', '#f8f8f2', '#75715e #f92672 #e6db74 #ae81ff #a6e22e #a6e22e #f92672 #f8f8f2 #66d9ef #f92672 #a6e22e #f8f8f2 #e6db74 #66d9ef #a6e22e #f92672'),
  githubdark: t('GitHub Dark', '#0d1117', '#e6edf3', '#8b949e #ff7b72 #a5d6ff #79c0ff #d2a8ff #ffa657 #ff7b72 #e6edf3 #79c0ff #7ee787 #79c0ff #ffa657 #a5d6ff #ffa657 #7ee787 #ffa198'),
  nightowl: t('Night Owl', '#011627', '#d6deeb', '#637777 #c792ea #ecc48d #f78c6c #82aaff #ffcb8b #7fdbca #d6deeb #80cbc4 #7fdbca #addb67 #addb67 #5ca7e4 #ffcb8b #addb67 #ef5350'),
  githublight: t('GitHub Light', '#ffffff', '#1f2328', '#6e7781 #cf222e #0a3069 #0550ae #8250df #953800 #cf222e #1f2328 #0550ae #116329 #0550ae #953800 #0a3069 #953800 #116329 #82071e', true),
  solarized: t('Solarized Light', '#fdf6e3', '#657b83', '#93a1a1 #859900 #2aa198 #d33682 #268bd2 #b58900 #859900 #657b83 #268bd2 #268bd2 #b58900 #cb4b16 #dc322f #b58900 #859900 #dc322f', true),
};

/** Prism token type → palette slot. Checked from the innermost type outwards. */
const TYPE_SLOT: Record<string, Slot> = {
  comment: 'comment', prolog: 'comment', doctype: 'comment', cdata: 'comment', shebang: 'comment',
  keyword: 'keyword', atrule: 'keyword', rule: 'keyword', important: 'keyword', directive: 'keyword', 'control-flow': 'keyword', module: 'keyword',
  string: 'string', char: 'string', 'attr-value': 'string', 'template-string': 'string', url: 'string', 'string-property': 'property',
  number: 'number', boolean: 'number', constant: 'number', symbol: 'number', unit: 'number', hexcode: 'number', color: 'number',
  function: 'function', 'function-variable': 'function', method: 'function', 'function-name': 'function', selector: 'function', macro: 'function',
  'class-name': 'className', 'maybe-class-name': 'className', namespace: 'className', 'type-annotation': 'className', annotation: 'className', decorator: 'className',
  builtin: 'builtin',
  operator: 'operator', entity: 'operator', arrow: 'operator',
  punctuation: 'punctuation',
  property: 'property', key: 'property', 'property-access': 'property',
  tag: 'tag', title: 'keyword',
  'attr-name': 'attrName',
  variable: 'variable', parameter: 'variable', interpolation: 'variable',
  regex: 'regex',
  inserted: 'inserted', 'inserted-sign': 'inserted', deleted: 'deleted', 'deleted-sign': 'deleted',
  bold: 'keyword', italic: 'string',
};

/* ---------- backgrounds ---------- */

export interface Background { name: string; stops: string[] | null } // null = transparent; one stop = solid
export const BACKGROUNDS: Record<string, Background> = {
  crimson: { name: 'Crimson', stops: ['#ff3b5c', '#7c1d6f'] },
  sunset: { name: 'Sunset', stops: ['#ff7e5f', '#feb47b'] },
  ocean: { name: 'Ocean', stops: ['#2193b0', '#6dd5ed'] },
  violet: { name: 'Violet', stops: ['#7f00ff', '#e100ff'] },
  mint: { name: 'Mint', stops: ['#11998e', '#38ef7d'] },
  candy: { name: 'Candy', stops: ['#f72585', '#7209b7', '#3a0ca3'] },
  midnight: { name: 'Midnight', stops: ['#0f2027', '#203a43', '#2c5364'] },
  peach: { name: 'Peach', stops: ['#ffecd2', '#fcb69f'] },
  slate: { name: 'Slate', stops: ['#1e293b'] },
  white: { name: 'White', stops: ['#ffffff'] },
  none: { name: 'Transparent', stops: null },
};

/* ---------- fonts ---------- */

export const FONTS: Record<string, { name: string; family: string; files: [string, string, string][] }> = {
  jetbrains: { name: 'JetBrains Mono', family: '"JetBrains Mono"', files: [[jb400, '400', 'normal'], [jb700, '700', 'normal'], [jb400i, '400', 'italic']] },
  fira: { name: 'Fira Code', family: '"Fira Code"', files: [[fc400, '400', 'normal'], [fc700, '700', 'normal']] },
  system: { name: 'System monospace', family: 'ui-monospace, "SF Mono", Menlo, Consolas', files: [] },
};
const FALLBACK = ', ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

const loaded = new Map<string, Promise<void>>();
/** Load a bundled font into the page (needed before drawing it on a canvas). */
export function loadFont(id: string): Promise<void> {
  const f = FONTS[id];
  if (!f || !f.files.length) return Promise.resolve();
  if (!loaded.has(id)) {
    const fam = f.family.replace(/"/g, '');
    loaded.set(id, Promise.all(f.files.map(async ([url, weight, style]) => {
      const face = new FontFace(fam, `url(${url}) format("woff2")`, { weight, style });
      document.fonts.add(await face.load());
    })).then(() => undefined).catch(() => undefined));
  }
  return loaded.get(id)!;
}

/** @font-face rules with the font files inlined, so an exported SVG looks right anywhere. */
async function embeddedFonts(id: string): Promise<string> {
  const f = FONTS[id];
  if (!f || !f.files.length) return '';
  const fam = f.family.replace(/"/g, '');
  const rules = await Promise.all(f.files.map(async ([url, weight, style]) => {
    const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return `@font-face{font-family:'${fam}';font-weight:${weight};font-style:${style};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2')}`;
  }));
  return rules.join('');
}

/* ---------- options & layout ---------- */

export interface Options {
  code: string;
  language: string;
  theme: string;
  background: string; // BACKGROUNDS key or 'custom'
  customColor: string;
  font: string;
  fontSize: number;
  padding: number;
  shadow: number;
  window: 'mac' | 'windows' | 'none';
  title: string;
  lineNumbers: boolean;
  firstLine: number;
  highlight: string; // e.g. "3, 5-7"
  tabSize: number;
  wrap: number; // 0 = off, else max characters per line
}

interface Seg { text: string; color: string; italic: boolean; bold: boolean; x: number }
interface Line { segs: Seg[]; num: number | null; source: number; width: number }

export interface Scene {
  o: Options; theme: Theme; font: string; lh: number;
  W: number; H: number;
  win: { x: number; y: number; w: number; h: number; r: number };
  barH: number; codeX: number; codeY: number; gutterX: number;
  lines: Line[]; marked: Set<number>; muted: string;
  titleFont: string;
}

export const MAX_LINES = 1000;

/** Parse "3, 5-7" into a set of line numbers. */
export function parseLines(spec: string): Set<number> {
  const out = new Set<number>();
  for (const part of spec.split(/[,\s]+/)) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let i = Math.min(a, b); i <= Math.min(Math.max(a, b), Math.min(a, b) + 5000); i++) out.add(i);
  }
  return out;
}

function expandTabs(line: string, size: number): string {
  if (!line.includes('\t')) return line;
  let out = '';
  for (const ch of line) out += ch === '\t' ? ' '.repeat(size - (out.length % size)) : ch;
  return out;
}

type Flat = { text: string; slot: Slot | null; bold: boolean };

function flatten(tokens: (string | Prism.Token)[], parents: string[], out: Flat[]) {
  for (const tok of tokens) {
    if (typeof tok === 'string') { out.push({ text: tok, slot: slotFor(parents), bold: parents.includes('bold') }); continue; }
    const alias = tok.alias ? (Array.isArray(tok.alias) ? tok.alias : [tok.alias]) : [];
    const types = [...parents, tok.type, ...alias];
    if (typeof tok.content === 'string') out.push({ text: tok.content, slot: slotFor(types), bold: types.includes('bold') });
    else flatten(Array.isArray(tok.content) ? tok.content : [tok.content], types, out);
  }
}
function slotFor(types: string[]): Slot | null {
  for (let i = types.length - 1; i >= 0; i--) { const s = TYPE_SLOT[types[i]]; if (s) return s; }
  return null;
}

const ctxFor = (() => { let c: CanvasRenderingContext2D | null = null; return () => (c ??= document.createElement('canvas').getContext('2d')!); })();

export function layout(o: Options): Scene {
  const theme = THEMES[o.theme] ?? THEMES.labstack;
  const fam = (FONTS[o.font] ?? FONTS.jetbrains).family + FALLBACK;
  const size = o.fontSize;
  const font = `${size}px ${fam}`;
  const lh = Math.round(size * 1.6);
  const ctx = ctxFor();
  const measure = (text: string, italic = false, bold = false) => { ctx.font = `${italic ? 'italic ' : ''}${bold ? '700 ' : ''}${font}`; return ctx.measureText(text).width; };

  // tokenize
  const src = o.code.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n').slice(0, MAX_LINES).map((l) => expandTabs(l, o.tabSize)).join('\n');
  const grammar = Prism.languages[o.language];
  const flat: Flat[] = [];
  if (grammar && o.language !== 'text') flatten(Prism.tokenize(src, grammar), [], flat);
  else flat.push({ text: src, slot: null, bold: false });

  // split into source lines of segments
  const srcLines: Flat[][] = [[]];
  for (const f of flat) {
    const parts = f.text.split('\n');
    parts.forEach((p, i) => {
      if (i > 0) srcLines.push([]);
      if (p) srcLines[srcLines.length - 1].push({ ...f, text: p });
    });
  }

  // wrap long lines by character count, then measure
  const lines: Line[] = [];
  srcLines.forEach((segs, i) => {
    const num = o.firstLine + i;
    let cur: Flat[] = [], count = 0, first = true;
    const push = () => { lines.push(build(cur, first ? num : null, num)); cur = []; count = 0; first = false; };
    for (const s of segs) {
      let text = s.text;
      while (o.wrap > 0 && count + [...text].length > o.wrap) {
        const room = o.wrap - count;
        const chars = [...text];
        cur.push({ ...s, text: chars.slice(0, room).join('') });
        text = chars.slice(room).join('');
        push();
      }
      if (text) { cur.push({ ...s, text }); count += [...text].length; }
    }
    push();
  });

  function build(segs: Flat[], num: number | null, source: number): Line {
    let x = 0;
    const out: Seg[] = segs.map((s) => {
      const italic = s.slot === 'comment' && o.font !== 'system';
      const seg: Seg = { text: s.text, color: s.slot ? theme.colors[s.slot] : theme.fg, italic, bold: s.bold, x };
      x += measure(s.text, italic, s.bold);
      return seg;
    });
    return { segs: out, num, source, width: x };
  }

  const muted = theme.colors.comment;
  const titleFont = `500 13px ${fam}`;
  const barH = o.window === 'none' ? 0 : 42;
  const side = 24, top = barH ? 6 : 22, bottom = 24;
  const digits = String(o.firstLine + srcLines.length - 1).length;
  const gutter = o.lineNumbers ? measure('0'.repeat(Math.max(2, digits))) + Math.round(size * 1.4) : 0;
  const codeW = Math.max(0, ...lines.map((l) => l.width));
  ctx.font = titleFont;
  const titleW = o.window !== 'none' && o.title ? ctx.measureText(o.title).width : 0;
  const minW = o.window === 'mac' ? titleW + 2 * 92 : o.window === 'windows' ? titleW + 190 : 0;
  const winW = Math.ceil(Math.max(codeW + gutter + 2 * side, minW, 280));
  const winH = Math.ceil(barH + top + lines.length * lh + bottom);
  const P = o.padding;
  return {
    o, theme, font, lh, W: winW + 2 * P, H: winH + 2 * P,
    win: { x: P, y: P, w: winW, h: winH, r: 12 },
    barH, gutterX: P + side, codeX: P + side + gutter, codeY: P + barH + top,
    lines, marked: parseLines(o.highlight), muted, titleFont,
  };
}

/* ---------- canvas renderer ---------- */

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function paintBackground(ctx: CanvasRenderingContext2D, s: Scene) {
  const stops = s.o.background === 'custom' ? [s.o.customColor] : BACKGROUNDS[s.o.background]?.stops;
  if (!stops) return;
  if (stops.length === 1) ctx.fillStyle = stops[0];
  else {
    const g = ctx.createLinearGradient(0, 0, s.W, s.H);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, s.W, s.H);
}

/** Draw the scene at the given pixel scale onto a canvas (resized to fit). */
export function draw(canvas: HTMLCanvasElement, s: Scene, scale: number) {
  canvas.width = Math.round(s.W * scale);
  canvas.height = Math.round(s.H * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, s.W, s.H);
  paintBackground(ctx, s);

  const { x, y, w, h, r } = s.win;
  // window + shadow (canvas shadows ignore the transform, so scale them by hand)
  ctx.save();
  if (s.o.shadow > 0) {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = s.o.shadow * scale;
    ctx.shadowOffsetY = (s.o.shadow / 2) * scale;
  }
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = s.theme.bg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  // highlighted lines
  s.lines.forEach((l, i) => {
    if (!s.marked.has(l.source)) return;
    const ly = s.codeY + i * s.lh;
    ctx.fillStyle = s.theme.light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.075)';
    ctx.fillRect(x, ly, w, s.lh);
    ctx.fillStyle = s.theme.colors.keyword;
    ctx.fillRect(x, ly, 3, s.lh);
  });
  ctx.restore();

  // border
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
  ctx.strokeStyle = s.theme.light ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();

  drawChrome(ctx, s);

  ctx.textBaseline = 'middle';
  s.lines.forEach((l, i) => {
    const ly = s.codeY + i * s.lh + s.lh / 2;
    if (s.o.lineNumbers && l.num !== null) {
      ctx.font = s.font;
      ctx.fillStyle = s.muted;
      ctx.globalAlpha = s.marked.has(l.source) ? 1 : 0.6;
      ctx.fillText(String(l.num), s.gutterX, ly);
      ctx.globalAlpha = 1;
    }
    for (const seg of l.segs) {
      ctx.font = `${seg.italic ? 'italic ' : ''}${seg.bold ? '700 ' : ''}${s.font}`;
      ctx.fillStyle = seg.color;
      ctx.fillText(seg.text, s.codeX + seg.x, ly);
    }
  });
}

function drawChrome(ctx: CanvasRenderingContext2D, s: Scene) {
  if (!s.barH) return;
  const { x, y, w } = s.win;
  const cy = y + s.barH / 2;
  ctx.textBaseline = 'middle';
  ctx.font = s.titleFont;
  ctx.fillStyle = s.muted;
  if (s.o.window === 'mac') {
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(x + 22 + i * 20, cy, 6, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    });
    if (s.o.title) { ctx.fillStyle = s.muted; ctx.textAlign = 'center'; ctx.fillText(s.o.title, x + w / 2, cy); ctx.textAlign = 'left'; }
  } else {
    if (s.o.title) ctx.fillText(s.o.title, x + 18, cy);
    ctx.strokeStyle = s.muted; ctx.lineWidth = 1.2;
    const bx = x + w - 26;
    ctx.beginPath(); ctx.moveTo(bx - 4.5, cy - 4.5); ctx.lineTo(bx + 4.5, cy + 4.5); ctx.moveTo(bx + 4.5, cy - 4.5); ctx.lineTo(bx - 4.5, cy + 4.5); ctx.stroke();
    ctx.strokeRect(bx - 40 - 4.5, cy - 4.5, 9, 9);
    ctx.beginPath(); ctx.moveTo(bx - 80 - 5, cy + 0.5); ctx.lineTo(bx - 80 + 5, cy + 0.5); ctx.stroke();
  }
}

/* ---------- SVG renderer ---------- */

const xml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v: number) => +v.toFixed(2);

export async function toSVG(s: Scene): Promise<string> {
  const { x, y, w, h, r } = s.win;
  const fam = xml((FONTS[s.o.font] ?? FONTS.jetbrains).family + FALLBACK);
  const size = s.o.fontSize;
  const defs: string[] = [];
  const body: string[] = [];

  const fonts = await embeddedFonts(s.o.font);
  if (fonts) defs.push(`<style>${fonts}</style>`);

  const stops = s.o.background === 'custom' ? [s.o.customColor] : BACKGROUNDS[s.o.background]?.stops;
  if (stops?.length === 1) body.push(`<rect width="${s.W}" height="${s.H}" fill="${stops[0]}"/>`);
  else if (stops) {
    defs.push(`<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${n(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`);
    body.push(`<rect width="${s.W}" height="${s.H}" fill="url(#bg)"/>`);
  }

  if (s.o.shadow > 0) defs.push(`<filter id="sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="${n(s.o.shadow / 2)}" stdDeviation="${n(s.o.shadow / 2)}" flood-color="#000" flood-opacity="0.45"/></filter>`);
  defs.push(`<clipPath id="win"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`);
  body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${s.theme.bg}"${s.o.shadow > 0 ? ' filter="url(#sh)"' : ''}/>`);

  const marks = s.lines.map((l, i) => (s.marked.has(l.source) ? i : -1)).filter((i) => i >= 0);
  if (marks.length) {
    const fill = s.theme.light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.075)';
    body.push(`<g clip-path="url(#win)">${marks.map((i) => {
      const ly = n(s.codeY + i * s.lh);
      return `<rect x="${x}" y="${ly}" width="${w}" height="${s.lh}" fill="${fill}"/><rect x="${x}" y="${ly}" width="3" height="${s.lh}" fill="${s.theme.colors.keyword}"/>`;
    }).join('')}</g>`);
  }
  body.push(`<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${s.theme.light ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.10)'}"/>`);

  if (s.barH) {
    const cy = n(y + s.barH / 2);
    const title = s.o.title ? xml(s.o.title) : '';
    if (s.o.window === 'mac') {
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => body.push(`<circle cx="${x + 22 + i * 20}" cy="${cy}" r="6" fill="${c}"/>`));
      if (title) body.push(`<text x="${n(x + w / 2)}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="${fam}" font-size="13" font-weight="500" fill="${s.muted}">${title}</text>`);
    } else {
      if (title) body.push(`<text x="${x + 18}" y="${cy}" dominant-baseline="central" font-family="${fam}" font-size="13" font-weight="500" fill="${s.muted}">${title}</text>`);
      const bx = x + w - 26;
      body.push(`<g stroke="${s.muted}" stroke-width="1.2" fill="none"><path d="M${bx - 4.5} ${cy - 4.5}L${bx + 4.5} ${cy + 4.5}M${bx + 4.5} ${cy - 4.5}L${bx - 4.5} ${cy + 4.5}"/><rect x="${bx - 44.5}" y="${cy - 4.5}" width="9" height="9"/><path d="M${bx - 85} ${cy + 0.5}H${bx - 75}"/></g>`);
    }
  }

  const text: string[] = [];
  s.lines.forEach((l, i) => {
    const ly = n(s.codeY + i * s.lh + s.lh / 2);
    if (s.o.lineNumbers && l.num !== null) text.push(`<text x="${s.gutterX}" y="${ly}" fill="${s.muted}"${s.marked.has(l.source) ? '' : ' fill-opacity="0.6"'}>${l.num}</text>`);
    if (!l.segs.length) return;
    // each segment is placed at its measured x, so columns stay aligned exactly as in the PNG
    text.push(l.segs.map((g) => `<text x="${n(s.codeX + g.x)}" y="${ly}" fill="${g.color}"${g.italic ? ' font-style="italic"' : ''}${g.bold ? ' font-weight="700"' : ''}>${xml(g.text)}</text>`).join(''));
  });
  body.push(`<g font-family="${fam}" font-size="${size}" dominant-baseline="central" style="white-space:pre" xml:space="preserve">${text.join('')}</g>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.W}" height="${s.H}" viewBox="0 0 ${s.W} ${s.H}"><defs>${defs.join('')}</defs>${body.join('')}</svg>`;
}
