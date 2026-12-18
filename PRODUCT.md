# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers and AI workflow builders who want to inspect, filter, and download `SKILL.md` skill bundles directly from public or private GitHub repositories without cloning entire repos.

## Product Purpose

Skill-It analyzes any GitHub repository URL or `owner/repo` shorthand in the browser, discovers all `SKILL.md` directories, lets users preview bundled files and rendered markdown, and packages selected skills into a ready-to-extract ZIP archive.

## Positioning

100% client-side GitHub skill discovery and ZIP packaging. No backend proxy, no server-side token storage, and automatic folder-name collision resolution for `.claude/skills/` extraction.

## Capabilities and Constraints

- Accepts full GitHub URLs, subpath URLs (`/tree/branch/path`), or `owner/repo` shorthand.
- Supports branch switching, multi-directory filtering, live search, and batch selection.
- Previews `SKILL.md` (rendered or raw) and all bundled files in a split-pane modal.
- Supports optional GitHub Personal Access Token stored only in `localStorage` for 5,000 req/hr and private repos.
- Includes a working light/dark theme toggle persisted in `localStorage`.

## Accessibility & Inclusion

- WCAG AA contrast (4.5:1 normal text, 3:1 large text) in both light and dark themes.
- Full keyboard navigation (Tab, Enter, Space, Escape) with visible focus rings and 44px minimum touch targets on mobile.