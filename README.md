# TheLabStack.ai

**Build. Experiment. Share.** | [thelabstack.ai](https://thelabstack.ai)

## Overview

TheLabStack.ai is a discovery portal for an open-source ecosystem of independent applications called "Labs." It serves as a central hub for finding, exploring, and launching digital engineering tools.

**Current Status:**
The portal is currently in a pre-launch state. All 12 Labs are marked as `planned`, and all 58 tools are marked as `coming-soon`. No Lab or tool links out yet — the registry, discovery portal and deployment pipeline are ready for the first Lab to go live.

## Features

- **Unified Registry:** A single source of truth (`public/data/tools.json`) drives all content, including lab cards, tool grids, and search indices.
- **Local Search:** Command palette (Cmd/Ctrl+K or `/`) searches tool names, tags, categories, and descriptions entirely in the browser.
- **Deep Linking:** Explore grid supports category filtering via URL parameters (e.g., `/?lab=pdf#tools`), plus a statically generated page for every Lab at `/labs/<id>/`.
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
| **Hosting** | Cloudflare Pages (Git integration), GitHub Actions for CI |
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
├── public/
│   ├── _headers              # Cloudflare Pages security + cache headers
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
│   ├── pages/               # Routes (index, about, labs/[slug], etc.)
│   └── styles/
│       └── global.css       # Design tokens (CSS variables)
└── .github/
    └── workflows/
        └── ci.yml           # GitHub Actions quality gate (Cloudflare Pages deploys)
```

## Tool Registry

The portal is driven by `public/data/tools.json`. This file defines all Labs and Tools.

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

- **Adding a Lab:** Define a new entry in the `labs` array of the registry.
- **Adding a Tool:** Add a new entry to the `tools` array, linking it to an existing lab ID.
- **Updating Metadata:** Modify fields in `tools.json` or `labs` entries.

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

Tokens are defined in `src/styles/global.css` and mapped to Tailwind classes like `bg-card`, `text-fg-2`, `border-line`, and `text-accent`. Lab-specific colors are applied via the `data-color` attribute.

## Deployment (Cloudflare Pages)

The site is hosted on **Cloudflare Pages** using its Git integration: Cloudflare builds and deploys every push to `main`, and every pull request gets its own preview URL on `*.pages.dev`. GitHub Actions (`.github/workflows/ci.yml`) is the quality gate. It type-checks, builds and validates the output on every push and pull request, but it does not deploy.

### 1. Create the Pages project

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Authorise the Cloudflare GitHub app for the `thelabstackai` organisation and select `thelabstack.ai.github.io`.
3. Build settings:

   | Setting | Value |
   | :--- | :--- |
   | Project name | `thelabstack` (the first `*.pages.dev` hostname comes from this) |
   | Production branch | `main` |
   | Framework preset | Astro |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | *(leave empty)* |
   | Environment variables | `NODE_VERSION` = `22`, `ASTRO_TELEMETRY_DISABLED` = `1` |

   The repository also has an `.nvmrc` (`22`), which the Pages build image reads. Do **not** set `BASE_PATH`: the site is served from the domain root.
4. Save and deploy. The first build publishes to `https://thelabstack.pages.dev`.

### 2. Custom domain

1. Add `thelabstack.ai` to Cloudflare (**Add a site**), then change the nameservers at your registrar to the two Cloudflare assigns. Wait until the zone shows **Active**.
2. In the Pages project → **Custom domains → Set up a custom domain**, add `thelabstack.ai`, then add `www.thelabstack.ai`. Cloudflare creates the proxied DNS records and issues the TLS certificates automatically.
3. **Redirect `www` to the apex.** Pages does not do this by itself. Go to **Rules → Redirect Rules → Create rule**:
   - *When incoming requests match*: Hostname equals `www.thelabstack.ai`
   - *Then*: Dynamic redirect, expression `concat("https://thelabstack.ai", http.request.uri.path)`, status **301**, **Preserve query string** on (keeps deep links such as `/?lab=pdf#tools`).
4. **SSL/TLS** → set encryption mode to **Full (strict)** and turn on **Always Use HTTPS**.

Canonical URLs, Open Graph URLs and the sitemap always point to `https://thelabstack.ai`. `public/_headers` also sends `X-Robots-Tag: noindex` on `*.pages.dev` hosts, so preview deployments never compete with the real domain in search results.

### 3. Response headers

`public/_headers` (copied to `dist/`) sets security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) and caching:

| Path | Cache policy |
| :--- | :--- |
| `/_astro/*` (hashed JS, CSS, fonts) | 1 year, `immutable` |
| `/data/*` (public registry) | 5 minutes, CORS `*` so Labs can read it |
| `/images/*` | 1 day |
| HTML | Cloudflare Pages default (revalidated on every deploy) |

### DNS summary

All records live in the Cloudflare zone for `thelabstack.ai` and are **proxied** (orange cloud):

| Name | Type | Target | Created by |
| :--- | :--- | :--- | :--- |
| `thelabstack.ai` | CNAME (flattened) | `thelabstack.pages.dev` | Pages → Custom domains |
| `www` | CNAME | `thelabstack.pages.dev` | Pages → Custom domains |
| `pdf`, `ai`, `dev`, … | CNAME | `<lab-project>.pages.dev` | Each Lab's Pages project |

Add one explicit custom domain per Lab. Don't use a wildcard record: custom domains are attached one at a time per Pages project, and a wildcard pointing at nothing is a takeover risk.

### Moving away from GitHub Pages

If GitHub Pages was enabled earlier, turn it off (repository **Settings → Pages → Unpublish site**, Source: *None*) so the site isn't published in two places. No `CNAME` file is needed with Cloudflare.

## Production Checklist

- [ ] Cloudflare Pages project connected to `thelabstackai/thelabstack.ai.github.io` with the build settings above.
- [ ] `thelabstack.ai` zone active on Cloudflare (nameservers changed at the registrar).
- [ ] Custom domains `thelabstack.ai` and `www.thelabstack.ai` attached and showing **Active**.
- [ ] `www` → apex Redirect Rule (301, preserve query string).
- [ ] SSL/TLS **Full (strict)** + **Always Use HTTPS**.
- [ ] GitHub Pages disabled for this repository.
- [ ] Optional: protect `main` with a branch rule that requires the **CI** check to pass.
- [ ] Enable *Private vulnerability reporting* (Settings → Code security) so the security policy in CONTRIBUTING.md works.
- [ ] Optionally replace `public/images/og.png` (1200×630) with a custom social card.
- [ ] Optionally create the issue labels used by the templates (`bug`, `tool-request`).

## Repository Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

**Lab Repositories:**
- `pdf-lab`
- `ai-lab`
- `image-lab`
- `dev-lab`
- `data-lab`
- `ops-lab`
- `cloud-lab`
- `security-lab`
- `audio-lab`
- `video-lab`
- `automation-lab`
- `experimental-lab` (hosted at `labs.thelabstack.ai`)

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
- **Tool Processing:** Individual Labs may process files in the browser or on a server. This is declared via the `processing` field in the registry. The portal does not claim files stay on the device unless the tool explicitly declares `browser` processing.

## License

MIT. See [LICENSE](LICENSE) for details.
