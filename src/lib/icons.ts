/**
 * Build-time icon helpers. Icons come from Lucide (by kebab-case name, as used in tools.json) and
 * are rendered once into an inline <svg> sprite; every usage is a tiny <use href="#i-name">.
 * This keeps the HTML small even with hundreds of tools and needs no client-side icon library.
 */
import { icons } from 'lucide';

type IconNode = [string, Record<string, string | number>][];

/** Brand marks Lucide does not ship. Inner SVG markup on a 24×24 grid, rendered with fill. */
const CUSTOM: Record<string, string> = {
  github:
    '<path fill="currentColor" stroke="none" d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.82 1.19 3.08 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>',
};

const pascal = (name: string) =>
  name.split('-').map((p) => (p ? p[0].toUpperCase() + p.slice(1) : '')).join('');

const lookup = (name: string): IconNode | undefined =>
  (icons as unknown as Record<string, IconNode>)[pascal(name)];

export const hasIcon = (name: string) => name in CUSTOM || !!lookup(name);

const esc = (v: string | number) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

export function iconInner(name: string): string {
  if (CUSTOM[name]) return CUSTOM[name];
  const node = lookup(name);
  if (!node) throw new Error(`Unknown icon "${name}"`);
  return node
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}/>`)
    .join('');
}

/** Icons used by the UI chrome itself (header, search, footer...). Registry icons are added on top. */
export const UI_ICONS = [
  'search', 'github', 'sun', 'moon', 'menu', 'x', 'arrow-right', 'arrow-up-right', 'corner-down-left',
  'command', 'layers', 'git-pull-request', 'bug', 'lightbulb', 'external-link', 'chevron-right', 'box',
  'shield-check', 'hard-drive', 'server', 'book-open-text', 'mail', 'clock', 'sparkles', 'code-xml',
  'heart', 'git-fork', 'star', 'arrow-down', 'filter', 'circle-dashed', 'flask-conical', 'scale',
  'cpu', 'mouse-pointer-click', 'circle-check', 'eye-off', 'zap',
];
