# Architecture

## Goals and Principles

TheLabStack.ai is a discovery portal for an open-source ecosystem of independent applications ("Labs"). The architecture is designed around the following principles:

*   **Static & Zero Backend:** The portal is a fully static site. There is no server-side runtime, no database, and no API backend for the portal itself.
*   **Registry-Driven:** All content, metadata, and navigation are derived from a single source of truth: `public/data/tools.json`.
*   **Portal Independence:** The portal does not depend on the internal implementation of any Lab. It only consumes metadata (URLs, names, statuses). Labs are independent repositories with their own deployments.
*   **Honest Status:** The system explicitly distinguishes between `planned`, `beta`, `active`, and `coming-soon` states. Planned items are never linked externally.
*   **Privacy First:** No analytics, no tracking cookies and no third-party scripts. The only third-party request is a call to the public GitHub API (from the Open Source section, loaded when scrolled into view) to list repositories; it falls back to static links if it fails. The theme preference is stored in `localStorage`.

## System Overview

The system consists of three main components: the Portal, the Registry, and the Labs.

```mermaid
flowchart TD
    subgraph Portal Repo
        A[thelabstack.ai.github.io] --> B[Cloudflare Pages]
        B --> C[thelabstack.ai]
        D[public/data/tools.json] --> E[Build Process]
        E --> F[Search Index JSON]
        E --> G[Static HTML/CSS/JS]
    end

    subgraph Labs
        H[Lab Repo: pdf-lab] --> I[Lab Deployment]
        I --> J[pdf.thelabstack.ai]
        K[Lab Repo: ai-lab] --> L[Lab Deployment]
        L --> M[ai.thelabstack.ai]
    end

    D -->|Metadata only: id, name, url, status| G
    C -->|Links to| J
    C -->|Links to| M
```

*   **Portal:** Built and hosted by Cloudflare Pages from the GitHub repository. Renders the UI based on the registry.
*   **Registry:** `tools.json` defines the structure. It is validated at build time and used to generate the search index and page content.
*   **Labs:** Independent repositories. Each Lab deploys to its own subdomain (e.g., `pdf.thelabstack.ai`). The portal links to these subdomains using URLs defined in the registry.

## Portal Internal Data Flow

The portal uses Astro 7 with static output. Data flows from the registry to the UI through a strict validation pipeline.

1.  **Source:** `public/data/tools.json` contains `settings`, `labs`, and `tools`.
2.  **Validation:** `src/data/registry.ts` loads the JSON and validates it using Zod.
    *   Invalid data (unknown categories, missing URLs for active tools, bad dates) causes the build to fail with a readable error list.
3.  **Derivation:** Validated data is transformed into derived structures:
    *   Lab cards with tool counts.
    *   Per-lab pages (`/labs/<id>/`).
    *   Explore grid data with filter chips.
    *   Featured and Recently Added lists.
    *   Search index (embedded as JSON in the page).
4.  **Rendering:** Components (`ToolCard`, `LabCard`, `SearchCommand`, etc.) consume the derived data.
5.  **Assets:**
    *   Icons are rendered at build time into an inline SVG sprite (`src/lib/icons.ts`).
    *   Fonts are self-hosted via Fontsource.

## Directory Layout

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions quality gate (no deploy)
├── public/
│   ├── _headers                # Cloudflare Pages security + cache headers
│   ├── data/
│   │   ├── tools.json          # The registry (source of truth)
│   │   └── tools.schema.json   # JSON Schema for editor autocomplete
│   └── images/                 # Tool previews, logos
├── src/
│   ├── components/             # Astro components (Header, ToolCard, etc.)
│   ├── config/
│   │   └── site.ts            # Site-wide links and metadata
│   ├── data/
│   │   └── registry.ts        # Zod schema, validation, derived data logic
│   ├── layouts/
│   │   └── MainLayout.astro   # SEO meta, Open Graph, JSON-LD
│   ├── lib/
│   │   └── icons.ts           # Icon sprite generation
│   ├── pages/
│   │   ├── index.astro        # Home page
│   │   ├── about.astro
│   │   ├── privacy.astro
│   │   ├── terms.astro
│   │   ├── 404.astro
│   │   └── labs/
│   │       └── [slug].astro   # Dynamic per-lab pages
│   └── styles/
│       └── global.css         # Design tokens, Tailwind v4 config
├── package.json
├── tsconfig.json
└── astro.config.mjs
```

## Contract Between Portal and Labs

The portal and Labs are decoupled. The portal does not know the internal structure of a Lab.

### Portal Knowledge
The portal only knows the following fields for each Lab/Tool from the registry:
*   `id`: Unique identifier (kebab-case).
*   `name`: Display name.
*   `description`: Short summary.
*   `url`: The live URL (e.g., `https://pdf.thelabstack.ai`).
*   `status`: `active`, `beta`, `planned`, `coming-soon`, `disabled`, `hidden`.
*   `icon`: Lucide icon name.
*   `color`: Theme color.
*   `processing`: `browser`, `server`, or `hybrid`.

### Lab Ownership
Each Lab repository owns:
*   Application code.
*   `README.md` and documentation.
*   `LICENSE`.
*   Issue tracker.
*   CI/CD pipeline.
*   Its own Cloudflare Pages project and custom domain (e.g. `pdf.thelabstack.ai`).

### Going Live
A Lab goes live by:
1.  Deploying its application to a subdomain (e.g., `pdf.thelabstack.ai`).
2.  Updating `public/data/tools.json` in the portal repository:
    *   Set `status` to `active` or `beta`.
    *   Set `url` to the live subdomain.
3.  Merging the change. The next build will link to the Lab.

## Recommended Lab Repository Template

Each Lab should follow this structure to ensure consistency and ease of integration.

### File Structure
```text
.
├── .github/
│   ├── workflows/
│   │   └── ci.yml            # Type-check / test / build on every PR
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
├── public/
│   └── _headers              # Security + cache headers
├── README.md
├── LICENSE                   # MIT recommended
└── package.json
```

### Naming Convention
| Repository Name | Subdomain |
| :--- | :--- |
| `pdf-lab` | `pdf.thelabstack.ai` |
| `ai-lab` | `ai.thelabstack.ai` |
| `image-lab` | `image.thelabstack.ai` |
| `dev-lab` | `dev.thelabstack.ai` |
| `data-lab` | `data.thelabstack.ai` |
| `ops-lab` | `ops.thelabstack.ai` |
| `cloud-lab` | `cloud.thelabstack.ai` |
| `security-lab` | `security.thelabstack.ai` |
| `audio-lab` | `audio.thelabstack.ai` |
| `video-lab` | `video.thelabstack.ai` |
| `automation-lab` | `automation.thelabstack.ai` |
| `experimental-lab` | `labs.thelabstack.ai` |

## Hosting, DNS and Domains (Cloudflare)

Everything is served by **Cloudflare Pages**, and DNS for `thelabstack.ai` lives in the same Cloudflare account. Each deployable unit, the portal and every Lab, is a separate Pages project connected to its own GitHub repository.

| Host | Pages project | Repository | How the domain is attached |
| :--- | :--- | :--- | :--- |
| `thelabstack.ai` | `thelabstack` | `thelabstack.ai.github.io` | Pages → Custom domains (apex, CNAME-flattened) |
| `www.thelabstack.ai` | `thelabstack` | — | Custom domain + 301 Redirect Rule to the apex |
| `pdf.thelabstack.ai` | `pdf-lab` | `pdf-lab` | Custom domain on the Lab's project |
| `<lab>.thelabstack.ai` | `<lab>-lab` | `<lab>-lab` | Same pattern for every Lab |

*   Adding a custom domain to a Pages project creates the proxied DNS record and TLS certificate automatically, because the zone is on Cloudflare. No `CNAME` files are used.
*   `www` → apex is a zone-level **Redirect Rule** (301, preserve query string), since Pages does not redirect hostnames itself.
*   SSL/TLS mode is **Full (strict)** with **Always Use HTTPS**.
*   Every pull request gets a preview deployment on `*.pages.dev`. `public/_headers` marks all `*.pages.dev` hosts `noindex`, and canonical URLs always point to `https://thelabstack.ai`.

> **Warning:** Do not rely on a wildcard DNS record (`*.thelabstack.ai`). Custom domains are attached explicitly, one per Pages project. A wildcard pointing at an unattached target is a subdomain-takeover risk.

A Lab does not have to use Cloudflare Pages. It can run on any host, including a server for tools that need a backend, as long as its subdomain points there. The portal only needs the URL in the registry.

## Build and Deployment Pipeline

**Deploy (Cloudflare Pages Git integration)** runs on every push to `main` (production) and every pull request (preview):

1.  Clone the repository and install dependencies (Node 22 from `NODE_VERSION` / `.nvmrc`).
2.  `npm run build`: Astro builds the static site and validates the registry. An invalid registry fails the build, and the previous production deployment stays live.
3.  Publish `dist/` (including `_headers`) to Cloudflare's network. Rollbacks are one click in the Pages dashboard.

**CI (GitHub Actions, `.github/workflows/ci.yml`)** runs on the same events as a quality gate that can be made a required check on `main`:

1.  Checkout, set up Node from `.nvmrc` with npm cache, `npm ci`.
2.  `astro check` (TypeScript and Astro diagnostics).
3.  `npm run build` (registry validation).
4.  Validate output: `index.html`, `404.html`, `_headers`, `robots.txt`, `sitemap-index.xml`, `data/tools.json` (parseable), the content pages and the Open Graph image all exist.

## Performance & Accessibility

*   **Static HTML:** No client-side framework runtime. Astro renders HTML at build time.
*   **Small Vanilla Scripts:** Minimal, framework-free JavaScript for the theme toggle, mobile menu, command palette, grid filter, terminal animation and repository list. All content renders without JavaScript.
*   **Inline SVG Sprite:** Each icon used by the registry or the UI is emitted once as a `<symbol>`; every usage is a small `<use href="#i-name">`, so 500 tool cards do not repeat SVG paths.
*   **Self-Hosted Fonts:** Inter, Space Grotesk, and JetBrains Mono are served locally via Fontsource.
*   **Reduced Motion:** Respects `prefers-reduced-motion` media query.
*   **Keyboard Accessible:** Command palette (`Cmd/Ctrl+K` or `/`) uses native `<dialog>` element for accessibility.
*   **No Tracking:** No analytics or cookies.

## Scaling

The architecture supports scaling from 5 to 500 tools.

*   **Per-Lab Pages:** Each Lab has its own page (`/labs/<id>/`), preventing a single page from becoming too large.
*   **Filter Chips:** Category filters allow users to narrow down the Explore grid.
*   **Pagination:** The Explore grid shows 12 cards per filter, with a "Show more" button. All cards are still in the static HTML (so they are indexable and work without JavaScript); the script only toggles visibility.
*   **Search Ranking:** Search is local and linear. With 500 tools, the search index is small enough to be embedded in the page and searched instantly in the browser.

## Future Options (Not Implemented)

The following features are not currently implemented but may be added in the future:

*   **Lab Health Checks:** Automated pinging of Lab URLs to verify uptime.
*   **Generated OG Images:** Dynamic generation of Open Graph images for social sharing.
