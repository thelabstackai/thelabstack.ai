# TheLabStack.ai

**Build. Experiment. Share.** | [thelabstack.ai](https://thelabstack.ai)

## Overview

TheLabStack.ai is a discovery portal for an open-source ecosystem of independent tool apps grouped into categories: AI Tools, PDF Tools, Image Tools, Developer Tools and more. It serves as a central hub for finding, exploring, and launching digital engineering tools.

**Current Status:**
The portal is currently in a pre-launch state. All 12 categories are marked as `planned`, and all 58 tools are marked as `coming-soon`. No category or tool links out yet — the registry, discovery portal and deployment pipeline are ready for the first category to go live.

## Features

- **Unified Registry:** A single source of truth (`public/data/tools.json`) drives all content, including category cards, tool grids, and search indices.
- **Local Search:** Command palette (Cmd/Ctrl+K or `/`) searches tool names, tags, categories, and descriptions entirely in the browser.
- **Deep Linking:** Explore grid supports category filtering via URL parameters (e.g., `/?category=pdf#tools`), plus a statically generated page for every category at `/tools/<id>/`.
- **Build-Time Validation:** Zod schema validation ensures data integrity. Invalid entries (unknown icons, missing URLs for active tools, bad dates) fail the build with readable error messages.
- **No Tracking:** No analytics, cookies, or third-party trackers. Theme preference is stored in `localStorage`.
- **Open Source Integration:** Fetches public repository data from the GitHub API client-side to display open-source projects, with static fallbacks.
- **Responsive Design:** Optimized for mobile and desktop with a dark-first design system.

## Tech Stack

| Component | Technology |
| :--- | :--- |
| **Framework** | Astro 7 (Static Output) |
| **Language** | TypeScript (Strict) |
| **Styling** | Tailwind CSS v4 (via `@tailwindcss/vite`) |
| **Icons** | Lucide (rendered to inline SVG sprite at build time) |
| **Fonts** | Self-hosted via Fontsource (Inter, Space Grotesk, JetBrains Mono) |
| **Validation** | Zod |
| **Runtime** | Node.js >= 22.12 |
| **Hosting** | Vercel (Git integration), DNS on Cloudflare, GitHub Actions for CI |
| **Backend** | None (Static site) |

## Quick Start

### Prerequisites
- Node.js >= 22.12
- npm

### Installation
```bash
npm ci
# or
npm install
```

### Development
Start the local development server at `http://localhost:4321`:
```bash
npm run dev
```

### Build
Generate the static site in the `dist/` directory:
```bash
npm run build
```

### Preview
Preview the production build locally:
```bash
npm run preview
```

### Check
Run type-checking and validation:
```bash
npm run check
```

## Project Structure

```text
.
├── vercel.json               # Vercel build, headers, caching, redirects
├── public/
│   └── data/
│       ├── tools.json        # Tool registry
│       └── tools.schema.json # JSON Schema for editor autocomplete
├── src/
│   ├── components/           # Astro components (Header, ToolCard, etc.)
│   ├── config/
│   │   └── site.ts          # Site-wide links and metadata
│   ├── data/
│   │   └── registry.ts      # Zod schema, validation, and derived data
│   ├── layouts/
│   │   └── MainLayout.astro # SEO, Open Graph, JSON-LD
│   ├── lib/
│   │   └── icons.ts         # Icon sprite generation
│   ├── pages/               # Routes (index, about, tools/[slug], etc.)
│   └── styles/
│       └── global.css       # Design tokens (CSS variables)
└── .github/
    └── workflows/
        └── ci.yml           # Quality gate (Vercel deploys)
```

## Tool Registry

The portal is driven by `public/data/tools.json`. This file defines all categories and tools.

**Minimal Tool Example:**
```json
{
  "id": "compress-pdf",
  "name": "Compress PDF",
  "description": "Reduce PDF file size while maintaining quality and readability.",
  "category": "pdf",
  "url": "https://pdf.thelabstack.ai/compress-pdf",
  "status": "coming-soon",
  "icon": "file-minus",
  "tags": ["shrink", "optimize", "reduce", "size"],
  "featured": true,
  "addedDate": "2026-10-01"
}
```

For full schema details and field definitions, see [docs/ADDING-TOOLS.md](docs/ADDING-TOOLS.md).

## Contributing to Content

- **Adding a category:** Define a new entry in the `categories` array of the registry.
- **Adding a Tool:** Add a new entry to the `tools` array, linking it to an existing category ID.
- **Updating Metadata:** Modify fields in `tools.json` or `categories` entries.

See [docs/ADDING-TOOLS.md](docs/ADDING-TOOLS.md) for detailed instructions.

## Design System

The design system uses CSS variables mapped to Tailwind theme colors.

### Color Tokens

| CSS variable | Tailwind class | Dark | Light | Use |
| :--- | :--- | :--- | :--- | :--- |
| `--bg` | `bg-bg` | `#090D14` | `#F8FAFC` | Page background |
| `--bg-2` | `bg-bg-2` | `#101722` | `#F1F5F9` | Secondary background |
| `--card` | `bg-card` | `#141D29` | `#FFFFFF` | Cards |
| `--accent` | `text-accent` / `bg-accent` | `#75E0A2` | `#15934F` | Primary accent (green, brand) |
| `--accent-2` | `text-accent-2` | `#63B3ED` | `#2B7BC0` | Secondary accent (blue) |
| `--accent-3` | `text-accent-3` | `#A78BFA` | `#7C5CDB` | Tertiary accent (violet) |
| `--text` | `text-fg` | `#F1F5F9` | `#0B1220` | Primary text |
| `--text-2` | `text-fg-2` | `#94A3B8` | `#475569` | Secondary text |
| `--border` | `border-line` | `#263445` | `#E2E8F0` | Borders |

Dark is the default theme; the toggle in the header switches to light and remembers the choice. Light-theme accents are darkened to keep WCAG AA contrast on white.

### Typography
- **Display:** Space Grotesk
- **Body:** Inter
- **Code/Terminal:** JetBrains Mono

Tokens are defined in `src/styles/global.css` and mapped to Tailwind classes like `bg-card`, `text-fg-2`, `border-line`, and `text-accent`. Category-specific colors are applied via the `data-color` attribute.

## Deployment (Vercel + Cloudflare DNS)

Code lives on **GitHub**, the site is built and hosted by **Vercel** (Git integration), and DNS for `thelabstack.ai` is on **Cloudflare**. Vercel deploys every push to `main` to production and gives every pull request its own preview URL. `.github/workflows/ci.yml` is the quality gate: it type-checks, builds and validates the output on every push and pull request, but does not deploy.

Build settings, security headers, caching and the old `/labs/*` → `/tools/*` redirect are all in `vercel.json`, so the Vercel dashboard needs no build configuration.

### 1. Import the project into Vercel

1. Vercel dashboard → **Add New… → Project → Import Git Repository**. Install the Vercel GitHub app for the `thelabstackai` organisation if asked, and pick `thelabstack.ai`. The repository can be private.
2. Vercel detects **Astro**. Leave the defaults (they are overridden by `vercel.json` anyway):

   | Setting | Value |
   | :--- | :--- |
   | Framework preset | Astro |
   | Root directory | `./` |
   | Build command | `npm run build` |
   | Output directory | `dist` |
   | Install command | `npm ci` |

3. **Environment variables:** add `ASTRO_TELEMETRY_DISABLED` = `1` (optional). Do **not** set `BASE_PATH`.
4. **Deploy.** The first build publishes to `https://<project>.vercel.app`.
5. **Settings → General → Node.js Version:** choose **22.x**.

### 2. Add the domain in Vercel

1. Project → **Settings → Domains → Add** → `thelabstack.ai`. When asked, choose to **redirect `www.thelabstack.ai` to `thelabstack.ai`** (Vercel adds both).
2. Vercel shows the DNS records it needs. Keep that page open for the next step.

### 3. DNS records in Cloudflare

Cloudflare dashboard → `thelabstack.ai` → **DNS → Records**. Delete any existing `A`, `AAAA` or `CNAME` records for `@` and `www`, then add the records Vercel showed you. They are usually:

| Type | Name | Content | Proxy status |
| :--- | :--- | :--- | :--- |
| `A` | `@` | `76.76.21.21` | **DNS only** (grey cloud) |
| `CNAME` | `www` | `cname.vercel-dns.com` | **DNS only** (grey cloud) |

If Vercel shows a different value (newer projects may get a project-specific target), use Vercel's value. If Vercel asks for a `TXT` record named `_vercel` to verify ownership, add that too.

**Use DNS only, not Proxied.** Vercel issues the TLS certificate and runs its own CDN; Cloudflare's proxy in front of it breaks certificate renewal and can cause redirect loops. Back in Vercel → Domains, both entries should turn **Valid Configuration** within a few minutes, and HTTPS is automatic.

Canonical URLs, Open Graph URLs and the sitemap always point to `https://thelabstack.ai`. Vercel sends `X-Robots-Tag: noindex` on preview deployments automatically, so they never compete with the real domain in search results.

### Response headers

`vercel.json` sets security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) and caching:

| Path | Cache policy |
| :--- | :--- |
| `/_astro/*` (hashed JS, CSS, fonts) | 1 year, `immutable` |
| `/data/*` (public registry) | 5 minutes, CORS `*` so tool apps can read it |
| `/images/*` | 1 day |
| HTML | Vercel default (revalidated on every deploy) |

### Category subdomains later

When a category app (e.g. PDF Tools) goes live as its own Vercel project, add `pdf.thelabstack.ai` under that project's **Settings → Domains**, then add the `CNAME` record Vercel shows (`pdf` → `cname.vercel-dns.com`, DNS only) in Cloudflare. Add one record per subdomain; don't use a wildcard.

## Production Checklist

- [ ] Vercel project imported from `thelabstackai/thelabstack.ai`, first deployment green.
- [ ] Node.js version set to 22.x in Vercel.
- [ ] `thelabstack.ai` and `www.thelabstack.ai` added in Vercel, with `www` redirecting to the apex.
- [ ] Cloudflare `A @` and `CNAME www` records added as **DNS only**; Vercel shows **Valid Configuration**.
- [ ] GitHub Pages turned off for this repository (Settings → Pages → Source: *None*) if it was ever enabled.
- [ ] Optional: protect `main` with a branch rule that requires the **CI** check to pass.
- [ ] Enable *Private vulnerability reporting* (Settings → Code security) so the security policy in CONTRIBUTING.md works.
- [ ] Optionally create the issue labels used by the templates (`bug`, `tool-request`).

## Repository Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

**Category app repositories:**
- `pdf-tools`
- `ai-tools`
- `image-tools`
- `dev-tools`
- `data-tools`
- `ops-tools`
- `cloud-tools`
- `security-tools`
- `audio-tools`
- `video-tools`
- `automation-tools`
- `experimental-tools` (hosted at `experimental.thelabstack.ai`)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Issue Templates:**
- Bug Report
- Tool Suggestion
- Contact

## Privacy

The portal itself contains no analytics, cookies, or tracking scripts.
- **Theme Preference:** Stored in `localStorage`.
- **Open Source Section:** Fetches public data from `api.github.com` client-side. Falls back to static links if the API is unavailable.
- **Tool Processing:** Individual tool apps may process files in the browser or on a server. This is declared via the `processing` field in the registry. The portal does not claim files stay on the device unless the tool explicitly declares `browser` processing.

## License

MIT. See [LICENSE](LICENSE) for details.
