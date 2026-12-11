# Architecture

## Goals and Principles

TheLabStack.ai is a discovery portal for an open-source ecosystem of independent tool apps grouped into categories such as AI Tools, PDF Tools and Image Tools. The architecture is designed around the following principles:

*   **Static & Zero Backend:** The portal is a fully static site. There is no server-side runtime, no database, and no API backend for the portal itself.
*   **Registry-Driven:** All content, metadata, and navigation are derived from a single source of truth: `public/data/tools.json`.
*   **Portal Independence:** The portal does not depend on the internal implementation of any tool app. It only consumes metadata (URLs, names, statuses). Category apps are independent repositories with their own deployments.
*   **Honest Status:** The system explicitly distinguishes between `planned`, `beta`, `active`, and `coming-soon` states. Planned items are never linked externally.
*   **Privacy First:** No analytics, no tracking cookies and no third-party scripts. The only third-party request is a call to the public GitHub API (from the Open Source section, loaded when scrolled into view) to list repositories; it falls back to static links if it fails. The theme preference is stored in `localStorage`.

## System Overview

The system consists of three main components: the Portal, the Registry, and the category apps.

```mermaid
flowchart TD
    subgraph Portal Repo
        A[thelabstack.ai] --> B[Vercel]
        B --> C[thelabstack.ai]
        D[public/data/tools.json] --> E[Build Process]
        E --> F[Search Index JSON]
        E --> G[Static HTML/CSS/JS]
    end

    subgraph Category apps
        H[Repo: pdf-tools] --> I[Deployment]
        I --> J[pdf.thelabstack.ai]
        K[Repo: ai-tools] --> L[Deployment]
        L --> M[ai.thelabstack.ai]
    end

    D -->|Metadata only: id, name, url, status| G
    C -->|Links to| J
    C -->|Links to| M
```

*   **Portal:** Built and hosted by Vercel from the GitHub repository. Renders the UI based on the registry.
*   **Registry:** `tools.json` defines the structure. It is validated at build time and used to generate the search index and page content.
*   **Category apps:** Independent repositories. Each one deploys to its own subdomain (e.g., `pdf.thelabstack.ai`). The portal links to these subdomains using URLs defined in the registry.

## Portal Internal Data Flow

The portal uses Astro 7 with static output. Data flows from the registry to the UI through a strict validation pipeline.

1.  **Source:** `public/data/tools.json` contains `settings`, `categories`, and `tools`.
2.  **Validation:** `src/data/registry.ts` loads the JSON and validates it using Zod.
    *   Invalid data (unknown categories, missing URLs for active tools, bad dates) causes the build to fail with a readable error list.
3.  **Derivation:** Validated data is transformed into derived structures:
    *   Category cards with tool counts.
    *   Per-category pages (`/tools/<id>/`).
    *   Explore grid data with filter chips.
    *   Featured and Recently Added lists.
    *   Search index (embedded as JSON in the page).
4.  **Rendering:** Components (`ToolCard`, `CategoryCard`, `SearchCommand`, etc.) consume the derived data.
5.  **Assets:**
    *   Icons are rendered at build time into an inline SVG sprite (`src/lib/icons.ts`).
    *   Fonts are self-hosted via Fontsource.

## Directory Layout

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml              # Quality gate (type-check, build, validate)
├── public/
│   ├── data/
│   │   ├── tools.json          # The registry (source of truth)
│   │   └── tools.schema.json   # JSON Schema for editor autocomplete
│   └── images/                 # Brand logos (images/brand), OG image, tool previews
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
│   │   └── tools/
│   │       └── [slug].astro   # Dynamic per-category pages
│   └── styles/
│       └── global.css         # Design tokens, Tailwind v4 config
├── package.json
├── tsconfig.json
└── astro.config.mjs
```

## Contract Between Portal and Category Apps

The portal and category apps are decoupled. The portal does not know the internal structure of an app.

### Portal Knowledge
The portal only knows the following fields for each category and tool from the registry:
*   `id`: Unique identifier (kebab-case).
*   `name`: Display name.
*   `description`: Short summary.
*   `url`: The live URL (e.g., `https://pdf.thelabstack.ai`).
*   `status`: `active`, `beta`, `planned`, `coming-soon`, `disabled`, `hidden`.
*   `icon`: Lucide icon name.
*   `color`: Theme color.
*   `processing`: `browser`, `server`, or `hybrid`.

### App Ownership
Each category app repository owns:
*   Application code.
*   `README.md` and documentation.
*   `LICENSE`.
*   Issue tracker.
*   CI/CD pipeline.
*   Its own deployment and custom domain (e.g. `pdf.thelabstack.ai`).

### Going Live
A category app goes live by:
1.  Deploying its application to a subdomain (e.g., `pdf.thelabstack.ai`).
2.  Updating `public/data/tools.json` in the portal repository:
    *   Set `status` to `active` or `beta`.
    *   Set `url` to the live subdomain.
3.  Merging the change. The next build will link to the app.

## Recommended Repository Template

Each category app should follow this structure to ensure consistency and ease of integration.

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
│   └── favicon.ico
├── README.md
├── LICENSE                   # MIT recommended
└── package.json
```

### Naming Convention
| Repository Name | Subdomain |
| :--- | :--- |
| `pdf-tools` | `pdf.thelabstack.ai` |
| `ai-tools` | `ai.thelabstack.ai` |
| `image-tools` | `image.thelabstack.ai` |
| `dev-tools` | `dev.thelabstack.ai` |
| `data-tools` | `data.thelabstack.ai` |
| `ops-tools` | `ops.thelabstack.ai` |
| `cloud-tools` | `cloud.thelabstack.ai` |
| `security-tools` | `security.thelabstack.ai` |
| `audio-tools` | `audio.thelabstack.ai` |
| `video-tools` | `video.thelabstack.ai` |
| `automation-tools` | `automation.thelabstack.ai` |
| `experimental-tools` | `experimental.thelabstack.ai` |

## Hosting, DNS and Domains (Vercel + Cloudflare DNS)

The portal is hosted on **Vercel** (Git integration with this GitHub repository). DNS for `thelabstack.ai` is on **Cloudflare**, with every Vercel-facing record set to **DNS only** so Vercel can issue certificates and serve from its own CDN. Each tool category app (PDF Tools, AI Tools, …) is its own repository and deployment on its own subdomain.

| Host | Served by | Repository | Cloudflare record |
| :--- | :--- | :--- | :--- |
| `thelabstack.ai` | Vercel | `thelabstack.ai` | `A @ 76.76.21.21` (DNS only) |
| `www.thelabstack.ai` | Vercel (redirects to apex) | — | `CNAME www cname.vercel-dns.com` (DNS only) |
| `pdf.thelabstack.ai` | Any host (e.g. its own Vercel project) | `pdf-tools` | `CNAME pdf …` as the host instructs |
| `<category>.thelabstack.ai` | Any host | `<category>-tools` | Same pattern for every category |

*   Use the exact record values the Vercel **Domains** page shows; the table lists the usual ones.
*   `www` → apex is a Vercel domain redirect (308), configured when the domain is added.
*   Preview deployments (`*.vercel.app`) get `X-Robots-Tag: noindex` from Vercel; canonical URLs always point to `https://thelabstack.ai`.

> **Warning:** Do not use a wildcard DNS record (`*.thelabstack.ai`). Attach each subdomain explicitly. A wildcard pointing at an unclaimed target is a subdomain-takeover risk.

A category app does not have to use Vercel. It can run on any host, including a server for tools that need a backend, as long as its subdomain points there. The portal only needs the URL in the registry.

## Build and Deployment Pipeline

**Deploy (Vercel Git integration)** runs on every push to `main` (production) and every pull request (preview):

1.  `npm ci`, then `npm run build` (settings in `vercel.json`). Astro builds the static site and validates the registry. An invalid registry fails the build, and the previous production deployment stays live.
2.  Vercel serves `dist/` with the headers, caching rules and redirects from `vercel.json`. Rollbacks are one click (**Deployments → Promote to Production** on an earlier deployment).

**CI (GitHub Actions, `.github/workflows/ci.yml`)** runs on the same events as a quality gate that can be made a required check on `main`:

1.  Checkout, set up Node from `.nvmrc` with npm cache, `npm ci`.
2.  `astro check` (TypeScript and Astro diagnostics).
3.  `npm run build` (registry validation).
4.  Validate output: `index.html`, `404.html`, `robots.txt`, favicons, the logo, `sitemap-index.xml`, `data/tools.json` (parseable), the content pages and the Open Graph image all exist.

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

*   **Per-Category Pages:** Each category has its own page (`/tools/<id>/`), preventing a single page from becoming too large.
*   **Filter Chips:** Category filters allow users to narrow down the Explore grid.
*   **Pagination:** The Explore grid shows 12 cards per filter, with a "Show more" button. All cards are still in the static HTML (so they are indexable and work without JavaScript); the script only toggles visibility.
*   **Search Ranking:** Search is local and linear. With 500 tools, the search index is small enough to be embedded in the page and searched instantly in the browser.

## Future Options (Not Implemented)

The following features are not currently implemented but may be added in the future:

*   **Health Checks:** Automated pinging of category app URLs to verify uptime.
*   **Generated OG Images:** Dynamic generation of Open Graph images for social sharing.
