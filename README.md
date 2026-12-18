# Skill-It — GitHub AI Skills Loader

Paste any GitHub repository link to discover, preview, and download AI skills (`SKILL.md` folders) as a single ready-to-use ZIP archive for Claude, Gemini, or other AI assistants.

## Features

- **Instant Skill Discovery:** Scans any GitHub repository URL or `owner/repo` shorthand for directories containing `SKILL.md` (automatically excluding hidden dot-directories).
- **Branch & Directory Filtering:** Switch between repository branches and filter skills by target parent directories.
- **Rich Markdown & File Preview:** Parses YAML frontmatter (`name`, `description`) and lets you inspect `SKILL.md` and every bundled file before downloading.
- **Client-Side ZIP Bundling:** Select individual skills or bulk-select and export them into a clean ZIP archive directly in your browser using JSZip.
- **GitHub Token Support:** Optionally add a Personal Access Token (stored locally in `localStorage` and sent only to `api.github.com`) to raise the API rate limit from 60/hour to 5,000/hour and access private repositories.
- **Light & Dark Themes:** Built-in theme switcher with persistent preference.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Libraries:** JSZip, js-yaml, react-markdown, remark-gfm, Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Usage

1. **Paste a GitHub URL** (e.g., `https://github.com/anthropics/skills` or `anthropics/skills`) and click analyze.
2. **Filter & Preview** discovered skills by directory or open any card to inspect its `SKILL.md` and companion files.
3. **Select & Download** your chosen skills as a single ZIP ready to upload to Claude or Gemini.

## License

This project is licensed under a proprietary **Non-Commercial, No Derivatives, No Duplication License**. See the [LICENSE](./LICENSE) file for full details.