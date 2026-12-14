/**
 * On-device text generation for the AI tools, with wllama (llama.cpp compiled to WebAssembly, with WebGPU when
 * the browser has it). Models are open-weight GGUF files from Hugging Face, pinned to a commit, downloaded once
 * into the browser's own storage (OPFS) and reused after that. Prompts and outputs never leave the device.
 */
import type { Wllama as WllamaType } from '@wllama/wllama';
import wasmUrl from '@wllama/wllama/esm/wasm/wllama.wasm?url';

export type ModelId = 'fast' | 'balanced' | 'best';

export interface ModelInfo {
  id: ModelId;
  label: string;
  name: string;
  /** Download size in bytes. */
  bytes: number;
  url: string;
  note: string;
}

const hf = (repo: string, rev: string, file: string) => `https://huggingface.co/${repo}/resolve/${rev}/${file}`;

export const MODELS: ModelInfo[] = [
  {
    id: 'fast',
    label: 'Fast',
    name: 'Qwen3.5 0.8B',
    bytes: 532_517_120,
    url: hf('unsloth/Qwen3.5-0.8B-GGUF', '6ab461498e2023f6e3c1baea90a8f0fe38ab64d0', 'Qwen3.5-0.8B-Q4_K_M.gguf'),
    note: 'Quickest, works on phones. Fine for short fixes; weaker on long rewrites.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    name: 'Qwen3.5 2B',
    bytes: 1_280_835_840,
    url: hf('unsloth/Qwen3.5-2B-GGUF', 'f6d5376be1edb4d416d56da11e5397a961aca8ae', 'Qwen3.5-2B-Q4_K_M.gguf'),
    note: 'Recommended. Good rewrites at a reasonable speed on most laptops.',
  },
  {
    id: 'best',
    label: 'Best',
    name: 'Qwen3.5 4B',
    bytes: 2_740_937_888,
    url: hf('unsloth/Qwen3.5-4B-GGUF', 'e87f176479d0855a907a41277aca2f8ee7a09523', 'Qwen3.5-4B-Q4_K_M.gguf'),
    note: 'Best writing. Needs a recent laptop or desktop with 8 GB+ of memory.',
  },
];

export const modelById = (id: ModelId) => MODELS.find((m) => m.id === id)!;

export const gb = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.round(n / 1e6)} MB`);

export type Status =
  | { state: 'idle' }
  | { state: 'downloading'; model: ModelId; loaded: number; total: number }
  | { state: 'loading'; model: ModelId }
  | { state: 'ready'; model: ModelId; gpu: boolean; threads: number }
  | { state: 'error'; message: string };

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

type Listener = (s: Status) => void;

class Engine {
  private w: WllamaType | null = null;
  private loaded: ModelId | null = null;
  private loading: Promise<void> | null = null;
  private busy: Promise<unknown> = Promise.resolve();
  private listeners = new Set<Listener>();
  status: Status = { state: 'idle' };

  on(fn: Listener) {
    this.listeners.add(fn);
    fn(this.status);
    return () => this.listeners.delete(fn);
  }
  private set(s: Status) {
    this.status = s;
    this.listeners.forEach((f) => f(s));
  }

  private async instance(): Promise<WllamaType> {
    if (this.w) return this.w;
    const { Wllama } = await import('@wllama/wllama');
    this.w = new Wllama({ default: wasmUrl }, { suppressNativeLog: true });
    return this.w;
  }

  /** Which models are already downloaded in this browser. */
  async cached(): Promise<Set<ModelId>> {
    const out = new Set<ModelId>();
    try {
      const w = await this.instance();
      const list = await w.cacheManager.list();
      for (const m of MODELS) {
        const name = await w.cacheManager.getNameFromURL(m.url);
        const hit = list.find((e) => e.name === name);
        if (hit && hit.size >= m.bytes) out.add(m.id);
      }
    } catch {
      /* storage unavailable (private window): nothing cached */
    }
    return out;
  }

  async remove(id: ModelId) {
    const w = await this.instance();
    if (this.loaded === id) await this.unload();
    await w.cacheManager.delete(modelById(id).url);
  }

  isLoaded(id: ModelId) {
    return this.loaded === id && this.status.state === 'ready';
  }

  /** Download (first time) and load a model. Resolves when it is ready to generate. */
  load(id: ModelId, signal?: AbortSignal): Promise<void> {
    if (this.isLoaded(id)) return Promise.resolve();
    if (this.loading) return this.loading.then(() => this.load(id, signal));
    this.loading = this.doLoad(id, signal).finally(() => (this.loading = null));
    return this.loading;
  }

  private async doLoad(id: ModelId, signal?: AbortSignal) {
    await this.busy.catch(() => undefined);
    await this.unload();
    const m = modelById(id);
    // A fresh instance per model keeps memory from the previous one from lingering.
    this.w = null;
    const w = await this.instance();
    const cores = navigator.hardwareConcurrency || 4;
    const threads = crossOriginIsolated ? Math.max(1, Math.min(8, cores - 1)) : 1;
    this.set({ state: 'downloading', model: id, loaded: 0, total: m.bytes });
    try {
      await w.loadModelFromUrl(m.url, {
        n_ctx: 4096,
        n_threads: threads,
        // Use the model's own chat template, with the slow "thinking" step turned off: rewriting doesn't need it.
        jinja: true,
        default_template_kwargs: { enable_thinking: false },
        // Any thinking that still appears stays in the text, where clean() removes it.
        reasoning_format: 'none',
        signal,
        progressCallback: ({ loaded, total }) => {
          if (loaded >= (total || m.bytes)) this.set({ state: 'loading', model: id });
          else this.set({ state: 'downloading', model: id, loaded, total: total || m.bytes });
        },
      });
      this.loaded = id;
      this.set({ state: 'ready', model: id, gpu: w.isSupportWebGPU(), threads: w.isMultithread() ? threads : 1 });
    } catch (e) {
      this.loaded = null;
      await w.exit().catch(() => undefined);
      this.w = null;
      const msg = signal?.aborted ? 'Download cancelled.' : friendly(e);
      this.set(signal?.aborted ? { state: 'idle' } : { state: 'error', message: msg });
      throw new Error(msg);
    }
  }

  async unload() {
    const w = this.w;
    this.loaded = null;
    if (w?.isModelLoaded()) await w.exit().catch(() => undefined);
    if (w) this.w = null;
  }

  /**
   * Stream a reply. Calls onText with the whole cleaned text so far (thinking blocks removed).
   * Resolves with the final text and speed.
   */
  generate(messages: Message[], onText: (text: string) => void, opts: { maxTokens?: number; temperature?: number; signal?: AbortSignal } = {}) {
    const run = this.busy.catch(() => undefined).then(async () => {
      const w = this.w;
      const id = this.loaded;
      if (!w || !id) throw new Error('No model is loaded.');
      const msgs = messages.map((x) => ({ ...x }));
      let raw = '';
      let tps = 0;
      const stream = await w.createChatCompletion({
        messages: msgs,
        stream: true,
        chat_template_kwargs: { enable_thinking: false },
        max_tokens: opts.maxTokens ?? 1024,
        // Qwen's recommended settings for non-thinking text tasks, a little cooler for faithful rewrites.
        temperature: opts.temperature ?? 0.7,
        top_p: 0.8,
        top_k: 20,
        penalty_present: 1.5,
        abortSignal: opts.signal,
      });
      for await (const chunk of stream) {
        if (opts.signal?.aborted) break;
        const t = chunk.choices[0]?.delta.content;
        if (t) {
          raw += t;
          onText(clean(raw));
        }
        if (chunk.timings) tps = chunk.timings.predicted_per_second;
      }
      return { text: clean(raw), tokensPerSecond: tps };
    });
    this.busy = run;
    return run;
  }
}

/** Drop <think>…</think> (finished or still open) and any leading blank lines. */
export function clean(s: string) {
  return s
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<think>[\s\S]*$/, '')
    .replace(/^\s+/, '');
}

function friendly(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  if (/quota|QuotaExceeded|no space/i.test(m)) return 'Your browser ran out of storage space for the model. Free some space, or choose a smaller model.';
  if (/memory|OOM|allocate/i.test(m)) return 'Your device ran out of memory loading this model. Try a smaller one.';
  if (/fetch|network|Failed to fetch/i.test(m)) return 'The model download failed. Check your connection and try again — it resumes where it stopped.';
  return `The model couldn’t start: ${m}`;
}

export const engine = new Engine();
