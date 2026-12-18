# AGENTS.md

Canonical instructions for all AI coding agents working in **Skill-It — GitHub AI Skills Loader**.

## Project Overview

Skill-It is a 100% client-side web application that scans any GitHub repository URL or `owner/repo` shorthand for directories containing `SKILL.md`, lets users filter and preview bundled files and rendered markdown, and packages selected skills into a ready-to-extract ZIP archive.

- **No backend proxy**: all GitHub API requests go directly from the browser to `api.github.com`.
- **No server-side token storage**: optional GitHub Personal Access Tokens are stored strictly in `localStorage`.
- **Folder collision resolution**: ZIP export resolves duplicate skill folder names for clean `.claude/skills/` extraction.

## Tech Stack

- **Framework**: React 19 + TypeScript 7 (`strict` via `tsconfig.json`)
- **Build Tool**: Vite 8 (`@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Libraries**: `jszip`, `js-yaml`, `react-markdown`, `remark-gfm`, `lucide-react`

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server
npm run build      # Type-check (tsc -b) and build production bundle
npm run preview    # Preview production build locally
```

Always run `npm run build` after code changes to verify TypeScript compilation and the Vite production build.

## Project Structure

```text
src/
├── App.tsx                       # Root application state & layout
├── main.tsx                      # React entry point
├── index.css                     # Tailwind CSS v4 imports & theme tokens
├── types/
│   └── skill.ts                  # Shared TypeScript interfaces
├── utils/
│   └── frontmatter.ts            # YAML frontmatter parser (js-yaml)
├── services/
│   ├── githubUrlParser.ts        # Parses GitHub URLs, /tree/branch/path, owner/repo
│   ├── githubApi.ts              # GitHub REST API client + optional PAT header
│   ├── skillAnalyzer.ts          # Discovers SKILL.md folders (excludes hidden dot-dirs)
│   └── zipBuilder.ts             # Client-side JSZip bundler with collision handling
└── components/
    ├── Header.tsx                # Top bar, branding, theme toggle, PAT settings
    ├── RepoInputForm.tsx         # Repository URL input & analyze trigger
    ├── SkillGrid.tsx             # Filterable/searchable catalog grid
    ├── SkillCard.tsx             # Individual skill card with selection state
    ├── SkillPreviewModal.tsx     # Split-pane modal (rendered/raw SKILL.md + files)
    └── DownloadBar.tsx           # Selection summary & ZIP download trigger
```

Reference docs at repository root:
- `PRODUCT.md` — product scope, capabilities, accessibility targets
- `DESIGN.md` — visual system, color tokens, typography, motion rules
- `README.md` — user-facing setup and usage

## Design System Rules (`DESIGN.md`)

- **Aesthetic**: Monochrome editorial catalog + structured developer workspace. Dial: `ENERGY 2 / RHYTHM 2 / MOTION 1`.
- **Surfaces & Tokens**: Use the CSS custom properties defined in `src/index.css` (`--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--border-hairline`, `--border-strong`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-hover`, `--accent-soft`). Support both light (default) and dark themes.
- **Typography**: `IBM Plex Sans` for UI/headings; `IBM Plex Mono` for paths, branches, file sizes, and code.
- **Grid & Borders**: Prefer 1px hairline structural borders (`--border-hairline`) over heavy drop shadows.
- **Radius Scale**: `2px` (`rounded-xs`) for tags/badges, `4px` (`rounded-sm`) for inputs/buttons, `6px` (`rounded-md`) for panels/modals. Avoid pill-everything.
- **Motion**: Fast, restrained transitions (`150ms ease`), strictly respecting `prefers-reduced-motion: reduce`.
- **Accessibility**: Maintain WCAG AA contrast (4.5:1 normal text, 3:1 large text) in both light and dark modes, full keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`), visible focus rings, and 44px minimum touch targets on mobile.

## Engineering Conventions

- **Client-side only**: Do not introduce backend servers, proxy endpoints, or third-party telemetry.
- **Security**: Never log or transmit the user's GitHub PAT anywhere except `Authorization` headers to `api.github.com`. Sanitize/handle untrusted markdown and repository paths safely.
- **TypeScript**: Keep types strict and explicit; avoid `any`.
- **Scope discipline**: Make focused, minimal edits. Do not add unsolicited features, refactors, or dependencies unless requested.
- **Verification**: Run `npm run build` before reporting completion on any code change.