# GitHub Copilot Instructions

Follow all project conventions, architecture rules, and design guidelines defined in [`AGENTS.md`](../AGENTS.md).

## Quick Reminders

- **Stack**: React 19, TypeScript, Vite 8, Tailwind CSS v4, JSZip, js-yaml, react-markdown.
- **100% Client-Side**: No backend proxy; GitHub PATs stay in `localStorage` and are sent only to `api.github.com`.
- **Design**: Follow `DESIGN.md` (1px hairline borders, `IBM Plex Sans` / `IBM Plex Mono`, light & dark CSS tokens, sharp-editorial radius scale, WCAG AA contrast).
- **Verify**: Run `npm run build` (`tsc -b && vite build`) after code changes.