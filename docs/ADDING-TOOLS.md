# Adding Tools and Categories

This guide explains how to extend the TheLabStack.ai registry. All content is driven by `public/data/tools.json`. The build process validates this file strictly; invalid data will fail the build.

## Overview

The registry (`public/data/tools.json`) defines two main entities:
1.  **Categories**: Toolkits such as "AI Tools", "PDF Tools" or "Developer Tools". Each is an independent application on its own subdomain.
2.  **Tools**: Specific features or utilities within a category.

The site derives all UI elements (cards, search index, sitemap, stats) from this JSON file. There is no database.

## Register a New Tool

To add a new tool, append an object to the `tools` array in `public/data/tools.json`.

### Step-by-Step

1.  **Choose an ID**: Use a unique, kebab-case string (e.g., `markdown-table`).
2.  **Assign a Category**: Set `category` to the `id` of an existing category (e.g., `dev`).
3.  **Set Status**: Determine the current state (see Status Lifecycle below).
4.  **Provide Metadata**: Fill in `name`, `description`, `icon`, `addedDate`, and `processing`.
5.  **Add URL (if applicable)**: If status is `active` or `beta`, `url` is required.
6.  **Validate**: Run `npm run build` (or `npm run dev`) — the registry is validated whenever the site is built or served.

### Example: Markdown Table Generator

Add the following object to the `tools` array:

```json
{
  "id": "markdown-table",
  "name": "Markdown Table Generator",
  "description": "Convert CSV or JSON data into formatted Markdown tables.",
  "category": "dev",
  "url": "https://dev.thelabstack.ai/markdown-table",
  "tags": ["markdown", "csv", "json", "table", "formatting"],
  "icon": "table",
  "status": "active",
  "addedDate": "2026-12-11",
  "processing": "browser",
  "featured": false
}
```

Only add `"preview"` once the screenshot file exists (see below).

## Tool Field Reference

| Field | Required? | Description |
| :--- | :--- | :--- |
| `id` | Yes | Unique identifier (kebab-case). Used for internal linking. |
| `name` | Yes | Display name of the tool. |
| `description` | Yes | Short summary shown on cards and in search results. |
| `category` | Yes | The `id` of the parent category (e.g., `dev`). Must match a category ID. |
| `url` | Conditional | Link to the tool. **Required** if status is `active` or `beta`. |
| `tags` | No | Array of keywords for search indexing. |
| `icon` | No (defaults to `box`) | Lucide icon name (kebab-case). Must exist in Lucide or the build fails. |
| `status` | No (defaults to `coming-soon`) | Lifecycle state: `active`, `beta`, `coming-soon`, `disabled`, `hidden`. |
| `addedDate` | Yes | Date added (YYYY-MM-DD). Used for "Recently Added" sorting. |
| `processing` | No | How data is handled: `browser`, `server`, or `hybrid`. Shown on card. |
| `featured` | No | Boolean. If `true`, tool appears in the "Featured" section. |
| `badge` | No | Optional override: `new` or `popular`. See "Badges" below. |
| `preview` | No | Path to screenshot image (e.g., `/images/tools/name.webp`). |

## Status Lifecycle

The `status` field determines how the tool is rendered and linked.

| Status | Behavior on Site | Linking |
| :--- | :--- | :--- |
| `coming-soon` | Listed in Explore grid. Search results link to the **category page**, not the tool. | No direct link. |
| `beta` | Listed in Explore grid. Shows a "Beta" badge. | Linked to `url`. |
| `active` | Listed in Explore grid. Standard display. | Linked to `url`. |
| `disabled` | Listed as "Unavailable". Greyed out. | No link. |
| `hidden` | Not rendered anywhere on the site. | N/A. |

## Featured Tools

Set `"featured": true` in the tool object.
*   Tools with `featured: true` appear in the "Featured" section on the homepage.
*   The number of featured tools displayed is controlled by `settings.featuredLimit` (default 6).
*   Live (`active`/`beta`) featured tools get an **Open Tool** button. Featured tools that are still `coming-soon` show a Coming soon badge and link to their category page instead. Live tools are listed first.

## Recently Added and "New" Badge

*   **Recently Added**: The "Recently Added" section sorts tools by `addedDate` in descending order. The number of items shown is controlled by `settings.recentLimit` (default 6).
*   **Automatic "New" Badge**: Any tool with status `active` or `beta` and an `addedDate` within the last `settings.newBadgeDays` (default 30) automatically displays a "New" badge.
*   **Manual Badge**: You can force a badge by setting `"badge": "new"` or `"badge": "popular"`. Use `popular` only if the tool has significant traffic or community recognition.

## Adding a Screenshot Preview

1.  Create a screenshot of the tool interface.
2.  Resize to **1280x720** pixels (16:9 — the featured card crops to this ratio).
3.  Convert to **WebP** format.
4.  Optimize to be under **~150 KB**.
5.  Save to `public/images/tools/` with a filename matching the tool ID (e.g., `markdown-table.webp`).
6.  Set the `preview` field in the tool object to `/images/tools/markdown-table.webp`.

If `preview` is omitted, the featured card renders an abstract, icon-based preview in the category's colour (clearly not a screenshot). Previews are only shown in the Featured section.

## Choosing an Icon

1.  Visit [lucide.dev/icons](https://lucide.dev/icons).
2.  Search for an appropriate icon.
3.  Copy the **kebab-case** name (e.g., `file-text`, `code-xml`, `table`).
4.  Paste this name into the `icon` field.
5.  **Note**: The icon must exist in the Lucide library. If you use a non-existent name, the build will fail.

## Add a New Category

Categories are the top-level groupings (AI Tools, PDF Tools, …). To add a new category, append an object to the `categories` array in `public/data/tools.json`.

### Example: a new "Learning Tools" category

```json
{
  "id": "learn",
  "name": "Learning Tools",
  "slug": "learn",
  "tagline": "Interactive explainers",
  "description": "Interactive explainers and practice tools for engineering concepts.",
  "url": "https://learn.thelabstack.ai",
  "icon": "graduation-cap",
  "color": "lime",
  "status": "planned"
}
```

The new category immediately gets a card in the Categories grid, a filter chip (once it has tools), a page at `/tools/learn/`, a search entry and a sitemap entry. When the category app is deployed, set `"status": "active"` and add `"repo"` once the repository exists.

### Category Field Reference

| Field | Required? | Description |
| :--- | :--- | :--- |
| `id` | Yes | Unique identifier (kebab-case). Used as `category` for tools. |
| `name` | Yes | Display name. |
| `slug` | Yes | Short name of the category's subdomain (shown as `<slug>.thelabstack.ai` when `url` is not set). The category page itself lives at `/tools/<id>/`. |
| `tagline` | No | Short phrase shown on the category page. |
| `description` | Yes | One or two sentences shown on the category card and category page. |
| `url` | Conditional | External link to the category app. **Required** if status is `active` or `beta`. |
| `repo` | No | GitHub repository URL. Only include if the repo exists. |
| `icon` | Yes | Lucide icon name (kebab-case). |
| `color` | No (defaults to `green`) | One of `green`, `blue`, `violet`, `red`, `orange`, `amber`, `cyan`, `pink`, `teal`, `indigo`, `sky`, `rose`, `lime`. Each has tuned dark and light theme values. |
| `status` | No (defaults to `planned`) | `active`, `beta`, or `planned`. |

**Note on Status**:
*   `planned`: Category is listed but not linked externally.
*   `active`/`beta`: Category is linked to `url`.

## Verify Locally

Run the following commands to ensure your changes are valid.

1.  **Type Check**:
    ```bash
    npm run check
    ```
    This runs `astro check` (TypeScript and Astro diagnostics). The registry itself is validated with Zod during `dev` and `build`.

2.  **Build**:
    ```bash
    npm run build
    ```
    This generates the static site. If the registry is invalid, the build fails.

3.  **Preview**:
    ```bash
    npm run preview
    ```
    Serves the built site locally to verify visual changes.

### Common Build Errors

If the registry is invalid, the build fails with a readable error list.

**Example: Unknown Category**
```text
Invalid tool registry (public/data/tools.json):
  • tool "markdown-table": unknown category "devtools"
```
*Fix*: Ensure `category` matches an existing `id` in the `categories` array.

**Example: Missing URL for Active Tool**
```text
Invalid tool registry (public/data/tools.json):
  • tool "markdown-table": status "active" requires a url
```
*Fix*: Add a valid `url` field or change status to `coming-soon`.

**Example: Invalid Icon**
```text
Invalid tool registry (public/data/tools.json):
  • tool "markdown-table": unknown Lucide icon "table-2"
```
*Fix*: Check [lucide.dev](https://lucide.dev) for the correct icon name.

## Checklist

Before submitting a Pull Request:

- [ ] Added tool/category object to `public/data/tools.json`.
- [ ] `id` is unique and kebab-case.
- [ ] `category` matches an existing category `id`.
- [ ] `icon` is a valid Lucide icon name.
- [ ] `status` is set correctly.
- [ ] `url` is provided if status is `active` or `beta`.
- [ ] `addedDate` is in YYYY-MM-DD format.
- [ ] `processing` is declared if applicable.
- [ ] Screenshot added to `public/images/tools/` if `preview` is used.
- [ ] `npm run check` passes without errors.
- [ ] `npm run build` succeeds.
- [ ] Previewed locally (`npm run preview`) in both themes to verify layout and links.
