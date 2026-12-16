/**
 * CI/CD pipeline validator: YAML syntax → official JSON Schema (SchemaStore / GitLab / CircleCI) → platform
 * checks the schemas can't express (unknown `needs`, cycles, undefined stages, retired runners…).
 * Every issue carries a line number from the YAML source. Runs entirely in the browser; schemas are
 * code-split and loaded only for the platform in use.
 */
import Ajv, { type ErrorObject, type ValidateFunction } from 'ajv';
import { parseDocument, LineCounter, isMap, isSeq, isScalar, type Node, type Document } from 'yaml';

export type Platform = 'github' | 'gitlab' | 'circleci';
export const PLATFORMS: Record<Platform, { name: string; file: string; load: () => Promise<unknown> }> = {
  github: { name: 'GitHub Actions', file: '.github/workflows/*.yml', load: () => import('./schemas/github-workflow.json').then((m) => m.default) },
  gitlab: { name: 'GitLab CI', file: '.gitlab-ci.yml', load: () => import('./schemas/gitlab-ci.json').then((m) => m.default) },
  circleci: { name: 'CircleCI', file: '.circleci/config.yml', load: () => import('./schemas/circleci.json').then((m) => m.default) },
};

export interface Issue { level: 'error' | 'warning'; line?: number; col?: number; where?: string; message: string; source: 'yaml' | 'schema' | 'lint' }
export interface Result { platform: Platform | null; detected: boolean; issues: Issue[]; summary: string }

type Seg = string | number;
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);

/* ---------- detection ---------- */

export function detect(data: unknown): Platform | null {
  if (!isObj(data)) return null;
  const jobs = isObj(data.jobs) ? Object.values(data.jobs).filter(isObj) : [];
  if ('version' in data && (isObj(data.workflows) || isObj(data.orbs) || jobs.some((j) => 'docker' in j || 'machine' in j || 'executor' in j || 'macos' in j))) return 'circleci';
  if ('on' in data || jobs.some((j) => 'runs-on' in j || ('uses' in j && typeof j.uses === 'string' && j.uses.includes('.github/workflows')))) return 'github';
  if (Array.isArray(data.stages) || 'include' in data || isObj(data.workflow) || Object.values(data).some((v) => isObj(v) && ('script' in v || 'trigger' in v || 'extends' in v))) return 'gitlab';
  if (isObj(data.jobs)) return 'github';
  return null;
}

/* ---------- source locations ---------- */

class Locator {
  constructor(private doc: Document, private lc: LineCounter) {}
  /** Node for a path, plus the key node that introduced it (if inside a map). */
  find(path: Seg[]): { node: Node | null; key: Node | null } {
    let node = this.doc.contents as Node | null, key: Node | null = null;
    for (const seg of path) {
      if (isMap(node)) {
        const pair = node.items.find((p) => isScalar(p.key) && String(p.key.value) === String(seg));
        if (!pair) return { node: null, key };
        key = pair.key as Node; node = pair.value as Node | null;
      } else if (isSeq(node) && typeof seg === 'number') {
        node = node.items[seg] as Node | null; key = node;
      } else return { node: null, key };
    }
    return { node, key };
  }
  pos(n: Node | null | undefined) {
    if (!n?.range) return {};
    const p = this.lc.linePos(n.range[0]);
    return { line: p.line, col: p.col };
  }
  /** Line of a path's key (or value), falling back to the nearest existing parent. */
  at(path: Seg[], preferKey = true) {
    for (let i = path.length; i >= 0; i--) {
      const { node, key } = this.find(path.slice(0, i));
      const n = preferKey ? key ?? node : node ?? key;
      if (n?.range) return this.pos(n);
    }
    return {};
  }
}

const where = (path: Seg[]) => path.reduce<string>((s, p) => (typeof p === 'number' ? `${s}[${p}]` : s ? `${s}.${p}` : String(p)), '');
const decode = (ptr: string): Seg[] => (ptr ? ptr.split('/').slice(1).map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~')).map((s) => (/^\d+$/.test(s) ? +s : s)) : []);

/* ---------- schema validation ---------- */

const compiled = new Map<Platform, Promise<ValidateFunction>>();
function validator(p: Platform) {
  if (!compiled.has(p)) {
    compiled.set(p, PLATFORMS[p].load().then((schema) => {
      const ajv = new Ajv({ strict: false, allErrors: true, verbose: true, validateFormats: false, validateSchema: false });
      return ajv.compile(schema as object);
    }));
  }
  return compiled.get(p)!;
}

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function suggest(word: string, options: string[]) {
  let best = '', score = Infinity;
  for (const o of options) { const s = lev(word.toLowerCase(), o.toLowerCase()); if (s < score) { score = s; best = o; } }
  return score > 0 && score <= Math.max(1, Math.min(3, Math.ceil(word.length / 3))) ? best : '';
}

type Err = ErrorObject & { parentSchema?: Obj; data?: unknown };
type Picked = { e: Err; oneOfRequired?: string[]; types?: string[] };

function resolve(root: Obj, s: unknown): unknown {
  let cur = s;
  for (let i = 0; i < 20 && isObj(cur) && typeof cur.$ref === 'string' && cur.$ref.startsWith('#/'); i++)
    cur = decode(cur.$ref.slice(1)).reduce<unknown>((o, k) => (isObj(o) ? o[String(k)] : undefined), root);
  return cur;
}

/** Reduce Ajv's all-branches error dump to the errors that explain the problem. */
function pick(errors: Err[], root: Obj): Picked[] {
  // oneOf/anyOf points: if one alternative has no errors at that spot, the others' errors there are noise
  // Ajv may hand back copies of schema objects, so compare them by content
  const sigs = new WeakMap<object, string>();
  const sig = (o: unknown) => { if (!isObj(o)) return String(o); let k = sigs.get(o); if (k === undefined) { k = JSON.stringify(o); sigs.set(o, k); } return k; };
  const quiet = new Set<string>();
  const combos = errors.filter((e) => (e.keyword === 'oneOf' || e.keyword === 'anyOf') && Array.isArray(e.schema));
  for (const c of combos) {
    const branches = (c.schema as unknown[]).map((b) => sig(resolve(root, b)));
    const here = new Set(errors.filter((e) => e.instancePath === c.instancePath && e !== c).map((e) => sig(e.parentSchema)));
    if (branches.some((b) => !here.has(b))) branches.forEach((b) => quiet.add(`${c.instancePath}|${b}`));
  }
  const byPath = new Map<string, Err[]>();
  for (const e of errors) {
    if (e.parentSchema && quiet.has(`${e.instancePath}|${sig(e.parentSchema)}`)) continue;
    if (['oneOf', 'anyOf', 'if', 'then', 'else', 'allOf', '$ref'].includes(e.keyword)) continue;
    const list = byPath.get(e.instancePath) ?? [];
    list.push(e);
    byPath.set(e.instancePath, list);
  }
  const out: Picked[] = [];
  for (const errs of byPath.values()) {
    const groups = new Map<unknown, Err[]>();
    for (const e of errs) { const k = e.parentSchema ? sig(e.parentSchema) : e; groups.set(k, [...(groups.get(k) ?? []), e]); }
    let gs = [...groups.values()];
    const typeOnly = (g: Err[]) => g.every((e) => e.keyword === 'type');
    if (gs.every(typeOnly)) {
      const types = [...new Set(gs.flat().flatMap((e) => [e.params.type].flat() as string[]))];
      out.push({ e: gs[0][0], types });
      continue;
    }
    gs = gs.filter((g) => !typeOnly(g));
    const reqOnly = gs.filter((g) => g.length === 1 && g[0].keyword === 'required');
    let others = gs.filter((g) => !reqOnly.includes(g));
    if (reqOnly.length >= 2) out.push({ e: reqOnly[0][0], oneOfRequired: reqOnly.map((g) => String(g[0].params.missingProperty)) });
    else others = [...others, ...reqOnly];
    if (others.length) {
      others.sort((a, b) => a.length - b.length);
      for (const e of others[0]) out.push({ e });
    }
  }
  return out;
}

function message(p: Picked, path: Seg[]): { msg: string; path: Seg[]; key: boolean } {
  const { e } = p;
  const at = where(path) || 'The file';
  const val = (x: unknown) => (typeof x === 'string' ? `“${x}”` : JSON.stringify(x));
  if (p.types) return { msg: `${at} should be ${p.types.map((t) => (t === 'object' ? 'a mapping (key: value)' : t === 'array' ? 'a list' : `a ${t}`)).join(' or ')}.`, path, key: true };
  if (p.oneOfRequired) return { msg: `${at} needs one of: ${p.oneOfRequired.map((x) => `“${x}”`).join(', ')}.`, path, key: true };
  switch (e.keyword) {
    case 'additionalProperties': {
      const prop = String(e.params.additionalProperty);
      const allowed = Object.keys((e.parentSchema?.properties as Obj) ?? {});
      const s = suggest(prop, allowed);
      return { msg: `Unknown key “${prop}”${path.length ? ` in ${where(path)}` : ''}.${s ? ` Did you mean “${s}”?` : ''}`, path: [...path, prop], key: true };
    }
    case 'required': return { msg: `${at} is missing “${e.params.missingProperty}”.`, path, key: true };
    case 'enum': {
      const allowed = (e.params.allowedValues as unknown[]) ?? [];
      const s = typeof e.data === 'string' ? suggest(e.data, allowed.filter((x): x is string => typeof x === 'string')) : '';
      return { msg: `${at} is ${val(e.data)}, which isn't allowed. ${s ? `Did you mean “${s}”? ` : ''}Use ${allowed.length <= 10 ? `one of: ${allowed.map(val).join(', ')}` : 'a supported value'}.`, path, key: false };
    }
    case 'const': return { msg: `${at} must be ${val(e.params.allowedValue)}.`, path, key: false };
    case 'type': return { msg: `${at} should be ${[e.params.type].flat().map((t) => (t === 'object' ? 'a mapping' : t === 'array' ? 'a list' : `a ${t}`)).join(' or ')}.`, path, key: false };
    case 'pattern': return { msg: `${at} ${val(e.data)} isn't in the expected format.`, path, key: false };
    case 'minItems': return { msg: `${at} needs at least ${e.params.limit} item${e.params.limit === 1 ? '' : 's'}.`, path, key: false };
    case 'minimum': case 'maximum': case 'exclusiveMinimum': case 'exclusiveMaximum':
      return { msg: `${at} ${e.message}.`, path, key: false };
    case 'propertyNames': return { msg: `${at} has an invalid key name.`, path, key: true };
    case 'minProperties': return { msg: `${at} can't be empty.`, path, key: true };
    default: return { msg: `${at} ${e.message ?? 'is invalid'}.`, path, key: false };
  }
}

/* ---------- platform checks ---------- */

function lintGithub(data: Obj, L: Locator, add: (i: Issue) => void) {
  const jobs = isObj(data.jobs) ? data.jobs : {};
  const ids = Object.keys(jobs);
  const RETIRED = ['ubuntu-18.04', 'ubuntu-20.04', 'macos-10.15', 'macos-11', 'macos-12', 'macos-13', 'windows-2016', 'windows-2019'];
  for (const [id, job] of Object.entries(jobs)) {
    if (!isObj(job)) continue;
    const needs = typeof job.needs === 'string' ? [job.needs] : Array.isArray(job.needs) ? job.needs : [];
    needs.forEach((n, i) => {
      if (typeof n === 'string' && !ids.includes(n)) {
        const s = suggest(n, ids);
        add({ level: 'error', source: 'lint', ...L.at(['jobs', id, 'needs', ...(typeof job.needs === 'string' ? [] : [i])], false), where: `jobs.${id}.needs`, message: `Job “${id}” needs “${n}”, but there's no job with that id.${s ? ` Did you mean “${s}”?` : ''}` });
      }
    });
    const runsOn = [job['runs-on']].flat().filter((x): x is string => typeof x === 'string');
    for (const r of runsOn) if (RETIRED.includes(r)) add({ level: 'error', source: 'lint', ...L.at(['jobs', id, 'runs-on'], false), where: `jobs.${id}.runs-on`, message: `The “${r}” runner has been retired by GitHub, so this job won't start. Use ubuntu-latest, macos-latest or windows-latest (or a current version).` });
    const steps = Array.isArray(job.steps) ? job.steps : [];
    steps.forEach((st, i) => {
      if (!isObj(st)) return;
      const uses = typeof st.uses === 'string' ? st.uses : '';
      if (uses && !uses.startsWith('./') && !uses.startsWith('docker://') && !uses.includes('@'))
        add({ level: 'error', source: 'lint', ...L.at(['jobs', id, 'steps', i, 'uses'], false), where: `jobs.${id}.steps[${i}].uses`, message: `“${uses}” has no version. Add one, e.g. ${uses}@v4 (or a commit SHA).` });
      const m = uses.match(/^actions\/(upload|download)-artifact@v([123])(\b|$)/);
      if (m) add({ level: 'error', source: 'lint', ...L.at(['jobs', id, 'steps', i, 'uses'], false), where: `jobs.${id}.steps[${i}].uses`, message: `actions/${m[1]}-artifact@v${m[2]} no longer works on GitHub.com. Upgrade to @v4.` });
      if (typeof st.run === 'string' && /::(set-output|save-state)\b/.test(st.run))
        add({ level: 'warning', source: 'lint', ...L.at(['jobs', id, 'steps', i, 'run'], false), where: `jobs.${id}.steps[${i}].run`, message: '“::set-output” / “::save-state” are deprecated. Write to $GITHUB_OUTPUT / $GITHUB_STATE instead, e.g. echo "name=value" >> "$GITHUB_OUTPUT".' });
    });
  }
  cycles(ids, (id) => { const j = jobs[id]; const n = isObj(j) ? j.needs : undefined; return (typeof n === 'string' ? [n] : Array.isArray(n) ? n : []).filter((x): x is string => typeof x === 'string'); },
    (loop) => add({ level: 'error', source: 'lint', ...L.at(['jobs', loop[0], 'needs']), where: `jobs.${loop[0]}.needs`, message: `Jobs need each other in a loop: ${loop.join(' → ')}.` }));
}

const GITLAB_RESERVED = new Set(['image', 'services', 'stages', 'types', 'before_script', 'after_script', 'variables', 'cache', 'include', 'workflow', 'default', 'spec']);

function lintGitlab(data: Obj, L: Locator, add: (i: Issue) => void) {
  const jobs = Object.entries(data).filter(([k, v]) => !GITLAB_RESERVED.has(k) && isObj(v)) as [string, Obj][];
  const visible = jobs.filter(([k]) => !k.startsWith('.')).map(([k]) => k);
  const all = jobs.map(([k]) => k);
  const hasInclude = 'include' in data;
  const stages = Array.isArray(data.stages) ? data.stages.map(String) : ['build', 'test', 'deploy'];
  const allStages = new Set(['.pre', '.post', ...stages]);
  for (const [id, job] of jobs) {
    if (typeof job.stage === 'string' && !allStages.has(job.stage) && !job.stage.includes('$')) {
      const s = suggest(job.stage, [...allStages]);
      add({ level: 'error', source: 'lint', ...L.at([id, 'stage'], false), where: `${id}.stage`, message: `Stage “${job.stage}” isn't listed in ${Array.isArray(data.stages) ? 'stages' : 'the default stages (build, test, deploy)'}.${s ? ` Did you mean “${s}”?` : ''}` });
    }
    for (const kw of ['needs', 'dependencies'] as const) {
      const list = Array.isArray(job[kw]) ? (job[kw] as unknown[]) : [];
      list.forEach((n, i) => {
        const name = typeof n === 'string' ? n : isObj(n) && typeof n.job === 'string' && !('project' in n) && !('pipeline' in n) ? n.job : null;
        const optional = isObj(n) && n.optional === true;
        if (name && !visible.includes(name) && !optional && !hasInclude) {
          const s = suggest(name, visible);
          add({ level: 'error', source: 'lint', ...L.at([id, kw, i], false), where: `${id}.${kw}`, message: `Job “${id}” lists “${name}” in ${kw}, but there's no such job.${s ? ` Did you mean “${s}”?` : ''}` });
        }
      });
    }
    const ext = [job.extends].flat().filter((x): x is string => typeof x === 'string');
    for (const e of ext) if (!all.includes(e) && !hasInclude) {
      const s = suggest(e, all);
      add({ level: 'error', source: 'lint', ...L.at([id, 'extends'], false), where: `${id}.extends`, message: `“${id}” extends “${e}”, which isn't defined in this file.${s ? ` Did you mean “${s}”?` : ''}` });
    }
    if (!id.startsWith('.') && !ext.length && !('script' in job) && !('trigger' in job) && !('run' in job) && !hasInclude)
      add({ level: 'error', source: 'lint', ...L.at([id]), where: id, message: `Job “${id}” has no script (or trigger). Every job needs one.` });
    if (('only' in job || 'except' in job) && 'rules' in job)
      add({ level: 'error', source: 'lint', ...L.at([id, 'rules']), where: id, message: `“${id}” mixes rules with only/except. GitLab doesn't allow both in one job.` });
    else if ('only' in job || 'except' in job)
      add({ level: 'warning', source: 'lint', ...L.at([id, 'only' in job ? 'only' : 'except']), where: id, message: 'only/except are no longer developed. Consider rules: instead.' });
  }
  cycles(visible, (id) => { const j = data[id]; const n = isObj(j) && Array.isArray(j.needs) ? j.needs : []; return n.map((x) => (typeof x === 'string' ? x : isObj(x) && typeof x.job === 'string' ? x.job : '')).filter(Boolean); },
    (loop) => add({ level: 'error', source: 'lint', ...L.at([loop[0], 'needs']), where: `${loop[0]}.needs`, message: `Jobs need each other in a loop: ${loop.join(' → ')}.` }));
  if (!visible.length) add({ level: 'error', source: 'lint', line: 1, message: 'No jobs found. A pipeline needs at least one job that is not hidden (hidden jobs start with “.”).' });
}

function lintCircle(data: Obj, L: Locator, add: (i: Issue) => void) {
  const jobs = isObj(data.jobs) ? Object.keys(data.jobs) : [];
  const wfs = isObj(data.workflows) ? data.workflows : {};
  for (const [wf, def] of Object.entries(wfs)) {
    if (!isObj(def) || !Array.isArray(def.jobs)) continue;
    const names: string[] = [];
    def.jobs.forEach((j) => {
      const [name, conf] = typeof j === 'string' ? [j, {}] : isObj(j) ? Object.entries(j)[0] ?? ['', {}] : ['', {}];
      if (name) names.push(isObj(conf) && typeof conf.name === 'string' ? conf.name : name);
    });
    def.jobs.forEach((j, i) => {
      const [name, conf] = typeof j === 'string' ? [j, {}] : isObj(j) ? Object.entries(j)[0] ?? ['', {}] : ['', {}];
      if (name && !name.includes('/') && !jobs.includes(name)) {
        const s = suggest(name, jobs);
        add({ level: 'error', source: 'lint', ...L.at(['workflows', wf, 'jobs', i], false), where: `workflows.${wf}.jobs`, message: `Workflow “${wf}” runs job “${name}”, which isn't defined under jobs.${s ? ` Did you mean “${s}”?` : ''}` });
      }
      const req = isObj(conf) && Array.isArray(conf.requires) ? conf.requires : [];
      for (const r of req) if (typeof r === 'string' && !names.includes(r))
        add({ level: 'error', source: 'lint', ...L.at(['workflows', wf, 'jobs', i], false), where: `workflows.${wf}.jobs`, message: `“${name}” requires “${r}”, which isn't in workflow “${wf}”.` });
    });
  }
}

function cycles(ids: string[], deps: (id: string) => string[], report: (loop: string[]) => void) {
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  let found = false;
  const visit = (n: string) => {
    if (found) return;
    if (state.get(n) === 1) { found = true; report([...stack.slice(stack.indexOf(n)), n]); return; }
    if (state.get(n) === 2 || !ids.includes(n)) return;
    state.set(n, 1); stack.push(n);
    for (const d of deps(n)) visit(d);
    stack.pop(); state.set(n, 2);
  };
  ids.forEach(visit);
}

/* ---------- main ---------- */

export async function validate(text: string, choice: Platform | 'auto'): Promise<Result> {
  const lc = new LineCounter();
  const doc = parseDocument(text, { lineCounter: lc, uniqueKeys: true, prettyErrors: false });
  const issues: Issue[] = [];
  for (const e of doc.errors) {
    const p = e.linePos?.[0] ?? (e.pos ? lc.linePos(e.pos[0]) : undefined);
    let msg = e.message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '');
    if (e.code === 'DUPLICATE_KEY') {
      const k = p ? (text.split('\n')[p.line - 1] ?? '').trim().replace(/^-\s+/, '').split(':')[0].trim().replace(/^["']|["']$/g, '') : '';
      msg = `Duplicate key${k ? ` “${k}”` : ''}: it appears twice in the same mapping, and the second one would silently replace the first.`;
    }
    if (e.code === 'TAB_AS_INDENT' || /tab/i.test(msg)) msg = 'Tabs can’t be used for indentation in YAML. Use spaces.';
    issues.push({ level: 'error', source: 'yaml', line: p?.line, col: p?.col, message: msg });
  }
  if (issues.length) return { platform: choice === 'auto' ? null : choice, detected: false, issues, summary: 'YAML syntax' };
  const data = doc.toJS({ maxAliasCount: 1000 }) as unknown;
  if (data === null || data === undefined) return { platform: null, detected: false, issues: [{ level: 'error', source: 'yaml', line: 1, message: 'The file is empty.' }], summary: '' };
  if (!isObj(data)) return { platform: null, detected: false, issues: [{ level: 'error', source: 'yaml', line: 1, message: 'A pipeline file must be a mapping of keys (like jobs: or stages:), not a list or a single value.' }], summary: '' };

  const platform = choice === 'auto' ? detect(data) : choice;
  if (!platform) return { platform: null, detected: false, issues: [], summary: 'unknown' };

  const L = new Locator(doc, lc);
  const validateFn = await validator(platform);
  if (!validateFn(data)) {
    const seen = new Set<string>();
    for (const p of pick((validateFn.errors ?? []) as Err[], validateFn.schema as Obj)) {
      const { msg, path, key } = message(p, decode(p.e.instancePath));
      if (seen.has(msg)) continue;
      seen.add(msg);
      issues.push({ level: 'error', source: 'schema', ...L.at(path, key), where: where(path), message: msg });
    }
  }
  const add = (i: Issue) => { if (!issues.some((x) => x.message === i.message)) issues.push(i); };
  if (platform === 'github') lintGithub(data, L, add);
  else if (platform === 'gitlab') lintGitlab(data, L, add);
  else lintCircle(data, L, add);

  issues.sort((a, b) => (a.line ?? 0) - (b.line ?? 0) || (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
  return { platform, detected: choice === 'auto', issues, summary: PLATFORMS[platform].name };
}
