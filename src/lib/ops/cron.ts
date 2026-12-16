/**
 * Standard 5-field cron (Vixie cron / crontab, also used by Kubernetes CronJobs and GitHub Actions):
 * parse with clear errors, describe in plain English, and compute upcoming run times.
 * Day matching follows Vixie cron: if day-of-month and day-of-week are both restricted (neither starts
 * with "*"), a day matches when EITHER matches; otherwise both must.
 */

export interface FieldDef { key: string; label: string; unit: string; min: number; max: number; names?: string[] }
export const FIELDS: FieldDef[] = [
  { key: 'minute', label: 'Minute', unit: 'minute', min: 0, max: 59 },
  { key: 'hour', label: 'Hour', unit: 'hour', min: 0, max: 23 },
  { key: 'dom', label: 'Day of month', unit: 'day-of-month', min: 1, max: 31 },
  { key: 'month', label: 'Month', unit: 'month', min: 1, max: 12, names: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] },
  { key: 'dow', label: 'Day of week', unit: 'day-of-week', min: 0, max: 7, names: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *',
};

type Part = { kind: 'all' | 'value' | 'range'; a: number; b: number; step: number; open?: boolean };
export interface Field { text: string; values: Set<number>; star: boolean; parts: Part[] }
export interface Parsed { fields: Field[]; macro?: string; reboot?: boolean; warnings: string[] }
export class CronError extends Error { constructor(msg: string, public field = -1) { super(msg); } }

function num(tok: string, f: FieldDef, i: number): number {
  const up = tok.toUpperCase();
  if (f.names) {
    const idx = f.names.indexOf(up);
    if (idx >= 0) return f.key === 'month' ? idx + 1 : idx;
  }
  if (!/^\d+$/.test(tok)) {
    if (/^[LW#]|[LW#]$|#/.test(up)) throw new CronError(`“${tok}” in ${f.label.toLowerCase()} is Quartz syntax (L, W, #), which standard cron doesn't support.`, i);
    throw new CronError(`“${tok}” isn't a valid ${f.label.toLowerCase()}${f.names ? ` (use ${f.min}–${f.max} or names like ${f.names[1]})` : ''}.`, i);
  }
  const n = +tok;
  if (n < f.min || n > f.max) throw new CronError(`${f.label} must be ${f.min}–${f.max}${f.key === 'dow' ? ' (0 and 7 are both Sunday)' : ''}, not ${n}.`, i);
  return n;
}

function parseField(text: string, i: number, warnings: string[]): Field {
  const f = FIELDS[i];
  if (text === '?' && (f.key === 'dom' || f.key === 'dow')) { warnings.push('“?” is Quartz/AWS syntax; standard cron treats this field as “*”.'); text = '*'; }
  const values = new Set<number>();
  const parts: Part[] = [];
  for (const tok of text.split(',')) {
    if (!tok) throw new CronError(`${f.label} has an empty item — check for a doubled or trailing comma.`, i);
    const [range, stepStr, extra] = tok.split('/');
    if (extra !== undefined) throw new CronError(`“${tok}” has more than one “/”.`, i);
    let step = 1;
    if (stepStr !== undefined) {
      if (!/^\d+$/.test(stepStr) || +stepStr === 0) throw new CronError(`Step “/${stepStr}” in ${f.label.toLowerCase()} must be a whole number above 0.`, i);
      step = +stepStr;
    }
    let a: number, b: number, kind: Part['kind'], open = false;
    if (range === '*') { a = f.min; b = f.key === 'dow' ? 6 : f.max; kind = 'all'; }
    else if (range.includes('-')) {
      const [x, y, z] = range.split('-');
      if (z !== undefined || !x || !y) throw new CronError(`“${range}” isn't a valid range.`, i);
      a = num(x, f, i); b = num(y, f, i);
      if (f.key === 'dow' && b === 0 && a > 0) b = 7;
      if (a > b) throw new CronError(`Range ${x}-${y} in ${f.label.toLowerCase()} goes backwards. Write it low to high, or split it with a comma.`, i);
      kind = 'range';
    } else {
      a = num(range, f, i);
      if (stepStr !== undefined) { b = f.key === 'dow' ? 6 : f.max; kind = 'range'; open = true; } else { b = a; kind = 'value'; }
    }
    for (let v = a; v <= b; v += step) values.add(f.key === 'dow' && v === 7 ? 0 : v);
    parts.push({ kind, a, b, step, open });
  }
  return { text, values, star: text.startsWith('*'), parts };
}

export function parse(expr: string): Parsed {
  const warnings: string[] = [];
  let src = expr.trim().replace(/\s+/g, ' ');
  if (!src) throw new CronError('Enter a cron expression, e.g. */5 * * * *');
  let macro: string | undefined;
  if (src.startsWith('@')) {
    const m = src.toLowerCase();
    if (m === '@reboot') return { fields: [], reboot: true, macro: m, warnings };
    if (!MACROS[m]) throw new CronError(`Unknown shortcut “${src}”. Try @hourly, @daily, @weekly, @monthly or @yearly.`);
    macro = m;
    src = MACROS[m];
  }
  const toks = src.split(' ');
  if (toks.length === 6 || toks.length === 7)
    throw new CronError(`This has ${toks.length} fields. Standard cron uses 5: minute, hour, day of month, month, day of week. If the first field is seconds (Quartz, Spring, some libraries), remove it.`);
  if (toks.length !== 5) throw new CronError(`Cron needs 5 fields separated by spaces (minute hour day month weekday); this has ${toks.length}.`);
  return { fields: toks.map((t, i) => parseField(t, i, warnings)), macro, warnings };
}

/* ---------- description ---------- */

const ord = (n: number) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const pad = (n: number) => String(n).padStart(2, '0');
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function name(i: number, v: number) {
  const k = FIELDS[i].key;
  if (k === 'month') return MONTHS[v - 1];
  if (k === 'dow') return DAYS[v];
  return String(v);
}

function phrase(i: number, fld: Field): string {
  const unit = FIELDS[i].unit;
  return list(fld.parts.map((p) => {
    if (p.kind === 'all') return p.step === 1 ? `every ${unit}` : `every ${ord(p.step)} ${unit}`;
    if (p.kind === 'value') return name(i, p.a);
    if (p.step === 1) return `${name(i, p.a)} through ${name(i, p.b)}`;
    if (p.open) return `every ${ord(p.step)} ${unit} from ${name(i, p.a)}`;
    return `every ${ord(p.step)} ${unit} from ${name(i, p.a)} through ${name(i, p.b)}`;
  }));
}

const singles = (fld: Field) => fld.parts.every((p) => p.kind === 'value');

export function describe(p: Parsed): string {
  if (p.reboot) return 'Once, when the system starts up.';
  const [m, h, dom, mon, dow] = p.fields;
  let time: string;
  const plainStep = (f: Field) => f.parts.length === 1 && f.parts[0].kind === 'all';
  if (singles(m) && singles(h) && m.values.size * h.values.size <= 8) {
    const times: string[] = [];
    for (const hh of [...h.values].sort((a, b) => a - b)) for (const mm of [...m.values].sort((a, b) => a - b)) times.push(`${pad(hh)}:${pad(mm)}`);
    time = `At ${list(times)}`;
  } else {
    let mp: string;
    if (plainStep(m)) mp = m.parts[0].step === 1 ? 'Every minute' : `Every ${m.parts[0].step} minutes`;
    else if (singles(m) && m.values.size === 1) mp = `At minute ${[...m.values][0]}`;
    else { const ph = phrase(0, m); mp = ph.startsWith('every') ? ph[0].toUpperCase() + ph.slice(1) : `At minute ${ph}`; }
    let hp = '';
    if (h.star && h.parts[0].step === 1) hp = mp.startsWith('Every') ? '' : ' past every hour';
    else if (h.parts.length === 1 && h.parts[0].kind === 'range' && h.parts[0].step === 1 && !h.parts[0].open) hp = `, between ${pad(h.parts[0].a)}:00 and ${pad(h.parts[0].b)}:59`;
    else if (plainStep(h)) hp = ` past every ${ord(h.parts[0].step)} hour`;
    else if (singles(h)) hp = plainStep(m) ? `, during hour ${list([...h.values].sort((a, b) => a - b).map((x) => `${pad(x)}:00`))}` : ` past hour ${list([...h.values].sort((a, b) => a - b).map(String))}`;
    else { const ph = phrase(1, h); hp = ph.startsWith('every') ? ` past ${ph}` : ` past hour ${ph}`; }
    time = mp + hp;
  }
  const days: string[] = [];
  const domR = !dom.star || dom.parts[0].step !== 1, dowR = !dow.star || dow.parts[0].step !== 1;
  const domPh = phrase(2, dom);
  const domText = domPh.startsWith('every') ? `on ${domPh}` : `on day-of-month ${domPh}`, dowText = `on ${phrase(4, dow)}`;
  if (domR && dowR && !dom.star && !dow.star) days.push(`${domText} or ${dowText}`);
  else if (domR && dowR) days.push(`${domText} if it's ${phrase(4, dow)}`);
  else { if (domR) days.push(domText); if (dowR) days.push(dowText); }
  const monthR = !mon.star || mon.parts[0].step !== 1;
  if (monthR) days.push(`in ${phrase(3, mon)}`);
  return [time, ...days].join(' ') + '.';
}

/* ---------- upcoming runs ---------- */

export function nextRuns(p: Parsed, from: Date, count: number, utc: boolean): Date[] {
  if (p.reboot) return [];
  const [m, h, dom, mon, dow] = p.fields;
  const d = new Date(from.getTime());
  const G = utc
    ? { mo: () => d.getUTCMonth(), da: () => d.getUTCDate(), wd: () => d.getUTCDay(), ho: () => d.getUTCHours(), mi: () => d.getUTCMinutes(),
        nextMonth: () => { d.setUTCMonth(d.getUTCMonth() + 1, 1); d.setUTCHours(0, 0, 0, 0); }, nextDay: () => { d.setUTCDate(d.getUTCDate() + 1); d.setUTCHours(0, 0, 0, 0); },
        nextHour: () => d.setUTCHours(d.getUTCHours() + 1, 0, 0, 0) }
    : { mo: () => d.getMonth(), da: () => d.getDate(), wd: () => d.getDay(), ho: () => d.getHours(), mi: () => d.getMinutes(),
        nextMonth: () => { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0, 0, 0); }, nextDay: () => { d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0); },
        nextHour: () => d.setHours(d.getHours() + 1, 0, 0, 0) };
  d.setSeconds(0, 0);
  d.setTime(d.getTime() + 60_000);
  const out: Date[] = [];
  const end = from.getTime() + 8 * 366 * 864e5;
  const either = !dom.star && !dow.star;
  while (out.length < count && d.getTime() < end) {
    if (!mon.values.has(G.mo() + 1)) { G.nextMonth(); continue; }
    const a = dom.values.has(G.da()), b = dow.values.has(G.wd());
    if (either ? !(a || b) : !(a && b)) { G.nextDay(); continue; }
    if (!h.values.has(G.ho())) { G.nextHour(); continue; }
    if (!m.values.has(G.mi())) { d.setTime(d.getTime() + 60_000); continue; }
    out.push(new Date(d.getTime()));
    d.setTime(d.getTime() + 60_000);
  }
  return out;
}
