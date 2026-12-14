/**
 * Tool registry — the single source of truth for every category and tool shown on the portal.
 *
 * The raw data lives in /public/data/tools.json (also served publicly at /data/tools.json so
 * individual tool apps can consume it). This module validates it at build time: an invalid registry
 * fails the build with a readable error instead of shipping a broken page.
 */
import { z } from 'astro/zod';
import raw from '../../public/data/tools.json';
import { hasIcon } from '../lib/icons';
import { site } from '../config/site';

export const CATEGORY_COLORS = [
  'green', 'blue', 'violet', 'red', 'orange', 'amber', 'cyan', 'pink', 'teal', 'indigo', 'sky', 'rose', 'lime',
] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be an ISO date (YYYY-MM-DD)');
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be kebab-case');

const CategorySchema = z.object({
  id: slug,
  name: z.string().min(1),
  slug: slug,
  tagline: z.string().optional(),
  description: z.string().min(1),
  url: z.url().optional(),
  repo: z.url().optional(),
  icon: z.string(),
  color: z.enum(CATEGORY_COLORS).default('green'),
  /** active: deployed and linkable · beta: deployed, still unstable · planned: not deployed yet */
  status: z.enum(['active', 'beta', 'planned']).default('planned'),
});

const ToolSchema = z.object({
  id: slug,
  name: z.string().min(1),
  description: z.string().min(1),
  category: slug,
  url: z.url().optional(),
  tags: z.array(z.string()).default([]),
  icon: z.string().default('box'),
  /**
   * active: live, linked · beta: live, linked, flagged Beta · coming-soon: listed, not linked
   * disabled: listed as unavailable (e.g. temporarily down) · hidden: not rendered anywhere
   */
  status: z.enum(['active', 'beta', 'coming-soon', 'disabled', 'hidden']).default('coming-soon'),
  featured: z.boolean().default(false),
  addedDate: isoDate,
  /** Optional editorial badge. "new" is also applied automatically to recently added live tools. */
  badge: z.enum(['new', 'popular']).optional(),
  /** Optional screenshot under /public, e.g. "/images/tools/compress-pdf.webp" */
  preview: z.string().optional(),
  /** Where files/data are processed. Only declare what the tool actually does. */
  processing: z.enum(['browser', 'server', 'hybrid']).optional(),
});

const RegistrySchema = z.object({
  $schema: z.string().optional(),
  version: z.number().int().default(1),
  settings: z
    .object({
      showComingSoon: z.boolean().default(true),
      newBadgeDays: z.number().int().min(0).default(30),
      recentLimit: z.number().int().min(1).default(6),
      featuredLimit: z.number().int().min(1).default(6),
    })
    .default({ showComingSoon: true, newBadgeDays: 30, recentLimit: 6, featuredLimit: 6 }),
  categories: z.array(CategorySchema).min(1),
  tools: z.array(ToolSchema),
});

export type Category = z.infer<typeof CategorySchema>;
export type RawTool = z.infer<typeof ToolSchema>;
export type Tool = RawTool & {
  cat: Category;
  /** true when the tool has a working destination the user can open */
  available: boolean;
  isNew: boolean;
  /** true when the tool is its own app on another host (e.g. homeroom.thelabstack.ai): it opens in a new tab */
  external: boolean;
};

function load() {
  const parsed = RegistrySchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  • ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid tool registry (public/data/tools.json):\n${issues}`);
  }
  const data = parsed.data;
  const errors: string[] = [];

  const categoryIds = new Set<string>();
  for (const cat of data.categories) {
    if (categoryIds.has(cat.id)) errors.push(`duplicate cat id "${cat.id}"`);
    categoryIds.add(cat.id);
    if (!hasIcon(cat.icon)) errors.push(`cat "${cat.id}": unknown Lucide icon "${cat.icon}"`);
    if (cat.status !== 'planned' && !cat.url) errors.push(`cat "${cat.id}": status "${cat.status}" requires a url`);
  }
  const toolIds = new Set<string>();
  for (const tool of data.tools) {
    if (toolIds.has(tool.id)) errors.push(`duplicate tool id "${tool.id}"`);
    toolIds.add(tool.id);
    if (!categoryIds.has(tool.category)) errors.push(`tool "${tool.id}": unknown category "${tool.category}"`);
    if (!hasIcon(tool.icon)) errors.push(`tool "${tool.id}": unknown Lucide icon "${tool.icon}"`);
    if ((tool.status === 'active' || tool.status === 'beta') && !tool.url)
      errors.push(`tool "${tool.id}": status "${tool.status}" requires a url`);
    if (Number.isNaN(Date.parse(tool.addedDate))) errors.push(`tool "${tool.id}": invalid addedDate`);
  }
  if (errors.length) throw new Error(`Invalid tool registry (public/data/tools.json):\n  • ${errors.join('\n  • ')}`);
  return data;
}

const data = load();
export const settings = data.settings;
export const categories: Category[] = data.categories;

const categoryById = new Map(categories.map((l) => [l.id, l]));
const now = Date.now();
const DAY = 86_400_000;

/** Every tool that may be rendered (hidden tools and, if configured, coming-soon tools removed). */
export const tools: Tool[] = data.tools
  .filter((t) => t.status !== 'hidden')
  .filter((t) => settings.showComingSoon || t.status !== 'coming-soon')
  .map((t) => {
    const available = (t.status === 'active' || t.status === 'beta') && !!t.url;
    const age = (now - Date.parse(t.addedDate)) / DAY;
    return {
      ...t,
      cat: categoryById.get(t.category)!,
      available,
      external: !!t.url && new URL(t.url).host !== new URL(site.url).host,
      isNew: available && (t.badge === 'new' || (age >= 0 && age <= settings.newBadgeDays)),
    };
  });

/** Live tools first, then alphabetical — a stable, useful default order. */
export const sortedTools = [...tools].sort(
  (a, b) => Number(b.available) - Number(a.available) || a.name.localeCompare(b.name),
);

export const toolsByCategory = (categoryId: string) => sortedTools.filter((t) => t.category === categoryId);

export const categoryStats = (categoryId: string) => {
  const list = tools.filter((t) => t.category === categoryId);
  return { total: list.length, available: list.filter((t) => t.available).length };
};

export const featuredTools = tools
  .filter((t) => t.featured)
  .sort((a, b) => Number(b.available) - Number(a.available))
  .slice(0, settings.featuredLimit);

export const recentTools = [...tools]
  .sort((a, b) => b.addedDate.localeCompare(a.addedDate) || a.name.localeCompare(b.name))
  .slice(0, settings.recentLimit);

export const totals = {
  categories: categories.length,
  tools: tools.length,
  available: tools.filter((t) => t.available).length,
  activeCategories: categories.filter((l) => l.status !== 'planned').length,
};

export const categoryHost = (cat: Category) => {
  if (!cat.url) return `${cat.slug}.thelabstack.ai`;
  const u = new URL(cat.url);
  return u.host + u.pathname.replace(/\/$/, '');
};

export const statusLabel: Record<RawTool['status'], string> = {
  active: 'Live',
  beta: 'Beta',
  'coming-soon': 'Coming soon',
  disabled: 'Unavailable',
  hidden: 'Hidden',
};

/** Compact index consumed by the client-side command palette (no icons/markup — keeps it small). */
export const searchIndex = {
  categories: categories.map((l) => ({ id: l.id, name: l.name, icon: l.icon, color: l.color, status: l.status })),
  tools: sortedTools.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    category: t.category,
    tags: t.tags,
    icon: t.icon,
    status: t.status,
    url: t.available ? t.url : undefined,
  })),
};

/** Every icon name referenced by the registry — used to build the inline SVG sprite. */
export const registryIcons = [...new Set([...categories.map((l) => l.icon), ...tools.map((t) => t.icon)])];
