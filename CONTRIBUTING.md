# Contributing to TheLabStack.ai

Welcome to TheLabStack.ai, the discovery portal for an open-source ecosystem of tools: AI Tools, PDF Tools, Developer Tools and more. Our mission is to help you Build, Experiment, and Share. We appreciate your interest in improving our digital engineering toolkit.

## Ways to Contribute

There are several ways you can help us grow:

*   **Report a Bug:** Found an issue? Open a bug report issue.
*   **Suggest a Tool:** Have an idea for a new tool or tool category? Submit a tool suggestion.
*   **Improve Documentation:** Fix typos, clarify instructions, or enhance existing docs.
*   **Register or Update a Tool:** Add new entries or update metadata in the registry.
*   **Build a tool:** Contribute to the independent applications that make up the ecosystem.

## Development Setup

Ensure you have Node.js version 22.12 or higher installed.

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start the development server:
    ```bash
    npm run dev
    ```
    The site will be available at `http://localhost:4321`.
3.  Run type checking:
    ```bash
    npm run check
    ```
4.  Build the project:
    ```bash
    npm run build
    ```

## Making Changes

*   **Branching:** Always branch from `main`.
*   **Pull Requests:** Keep PRs small and focused on a single change.
*   **Commits:** Use conventional-ish commit messages (e.g., `feat:`, `fix:`, `docs:`).
*   **Validation:** Run `npm run check` and `npm run build` locally before pushing.
*   **UI Changes:**
    *   Include screenshots in your PR description.
    *   Provide screenshots for both light and dark themes.
    *   Verify functionality on keyboard navigation and mobile viewports.

## Registry Changes

The tool registry is defined in `public/data/tools.json`. For detailed instructions, see `docs/ADDING-TOOLS.md`.

**Rules for Registry Entries:**

*   **Honest Status:** Never mark a tool as `active` or `beta` unless it is deployed and accessible.
*   **Processing Accuracy:** Never claim `browser` processing unless the tool actually processes files in the browser.
*   **Badges:** Do not use fabricated badges like `popular`. Only use `popular` if it is genuinely true.
*   **Descriptions:** Keep tool descriptions under ~90 characters.

## Code Style

*   **TypeScript:** Use strict mode.
*   **Components:** Use Astro components.
*   **Styling:** Use Tailwind CSS utilities with design tokens defined in `src/styles/global.css`.
*   **Dependencies:** Do not add new runtime dependencies without prior discussion.
*   **Privacy:** Do not include trackers, analytics, or secrets in frontend code.

## Reporting Security Issues

Do not open public issues for security vulnerabilities. Instead, use GitHub's private vulnerability reporting feature via the **Security** tab in the repository.

## Code of Conduct

Be respectful to all contributors. Harassment is not tolerated.

## License

All contributions are made under the MIT License.
