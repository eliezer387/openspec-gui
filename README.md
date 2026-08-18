# OpenSpec GUI

A browser-based visualizer for [OpenSpec](https://openspec.dev) repositories. It renders your `openspec/` folder — project context, capability specs, change proposals, task lists, and spec deltas — as an interactive, navigable interface instead of raw Markdown files.

Everything runs **entirely in your browser**: your spec files are read locally and never leave your machine. There is no server, no upload, and no account.

**[Try the live app](https://eliezer387.github.io/openspec-gui/)**

## Features

- **Visualize OpenSpec repos** — browse `project.md`, specs, active and archived changes, proposals, designs, task checklists, and spec deltas.
- **Requirement & scenario highlighting** — RFC 2119 keywords (`MUST`, `SHALL`, `SHOULD`, `MAY`, …) are detected and highlighted, and Gherkin-style scenarios are rendered as structured steps.
- **Load a folder in two ways**:
  - **Choose folder** — pick any directory (e.g. your `openspec/` folder) with the native file picker.
  - **Drag & drop** — drop the folder anywhere on the page.
- **Auto-refresh** — when a folder is opened via the file picker, the app watches it and reloads automatically when files change (great for spec-driven workflows).
- **Full-text search** — search across specs, changes, and tasks from the sidebar.
- **Dark mode** — automatic and manual theme toggle, persisted between sessions.
- **i18n** — the interface is available in Spanish and English; switch with the language toggle in the header (auto-detected from your browser on first visit, persisted afterwards).
- **Session persistence** — the last loaded repo, your selection, theme, and language are restored on reload.

## Demo data

The repository ships with a bundled sample OpenSpec repo under [`sample/openspec/`](sample/openspec) ("Acme Store") so you can try the app without your own spec files. It includes:

- A `project.md` with project context.
- Three capability specs: `auth`, `payments`, and `ui`.
- An active change: `add-remember-me` (with proposal, design, tasks, and a spec delta).
- An archived change: `add-dark-mode`.

To load it, **drag the `sample/openspec` folder** into the app or use **"Choose folder"** and select that directory.

## Prerequisites

- [Node.js](https://nodejs.org) 18+ and npm.
- A modern browser with the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API) (Chrome, Edge, or Opera) for the **"Choose folder"** button. **Drag & drop** works in all modern browsers, including Firefox and Safari.

## Installation

```bash
npm install
```

## Usage

Start the development server:

```bash
npm run dev
```

Then open the URL printed in the terminal (by default `http://localhost:5173`).

1. Click **"Choose folder"** and select your `openspec/` directory, or drag & drop it onto the page.
2. Use the sidebar to browse specs, active changes, and archived changes.
3. Click **Auto-refresh** to toggle live reloading of the opened folder.
4. Type in the search box to find specs, changes, or tasks.
5. Use the theme toggle in the header to switch between light and dark mode.
6. Use the language toggle in the header to switch between **Español** and **English**.

### Browser support for "Choose folder"

The file picker relies on the File System Access API and is only available in Chromium-based browsers. On other browsers the button is disabled and **drag & drop** is the supported way to load a folder. Folders loaded by drag & drop are read once (no auto-refresh).

## Production build

```bash
npm run build
```

The optimized build is emitted to `dist/`. Preview it locally with:

```bash
npm run preview
```

## Deploy to GitHub Pages

The repository includes a [GitHub Actions workflow](.github/workflows/deploy.yml) that builds the app and publishes it to GitHub Pages automatically on every push to `main`.

1. Go to **Settings → Pages** in your repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

The site will be available at [https://eliezer387.github.io/openspec-gui/](https://eliezer387.github.io/openspec-gui/). The build uses `base: '/openspec-gui/'` in `vite.config.ts`, so assets are served from the correct sub-path.

## Available scripts

| Script              | Description                                      |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Start the Vite development server                |
| `npm run build`     | Type-check and build for production              |
| `npm run preview`   | Preview the production build locally             |
| `npm run lint`      | Lint the codebase with ESLint                    |
| `npm test`          | Run the unit tests with Vitest                   |
| `npm run test:watch`| Run the unit tests in watch mode                 |

## Project structure

```
├── public/            # Static assets (favicon)
├── sample/
│   └── openspec/      # Demo OpenSpec repo (Acme Store)
├── src/
│   ├── components/    # React UI components (Sidebar, SpecView, ChangeView, …)
│   ├── i18n/          # Locale dictionaries (es/en) and translation context
│   ├── lib/           # Parsing, loading, search, watching logic (+ unit tests)
│   ├── state/         # React context providers (repo state, theme)
│   ├── sample.ts      # Bundled demo data loader
│   ├── types.ts       # Shared TypeScript types
│   ├── App.tsx        # Main application shell
│   └── main.tsx       # Entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev) for tooling and builds
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Vitest](https://vitest.dev) for unit tests
- [markdown-it](https://github.com/markdown-it/markdown-it) for Markdown rendering
- [lucide-react](https://lucide.dev) for icons

## Privacy

OpenSpec GUI is fully client-side. Spec files are read with the browser's file system APIs, rendered locally, and — unless you re-open the same folder later — are only stored in your browser's local storage so your session can be restored. Nothing is uploaded or sent to any server.

## License

[MIT](LICENSE) © Eliezer