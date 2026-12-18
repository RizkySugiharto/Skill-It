# Skill-It Design System

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Visual Direction

Monochrome editorial catalog meets structured developer workspace, inspired by architectural e-commerce grid systems (MONOCHROME Summer 2026) and clean course/module discovery platforms.

## Color System

Two neutral surfaces + one deliberate functional accent:

### Light Mode (Default)
- `--bg-canvas`: `#F6F6F3` (warm architectural paper)
- `--bg-surface`: `#FFFFFF` (crisp catalog surface)
- `--bg-subtle`: `#EFEFEA` (recessed input/toolbar surface)
- `--border-hairline`: `#DEDED8` (1px structural grid lines)
- `--border-strong`: `#18181B` (active selection & primary frames)
- `--text-primary`: `#111113` (high-contrast ink, >15:1)
- `--text-secondary`: `#52525B` (metadata & descriptions, >7:1)
- `--text-muted`: `#63636B` (labels & secondary metadata, >5.2:1)
- `--accent`: `#C9411E` (signal vermilion for active indicators & primary highlight, >5.1:1 on white)
- `--accent-hover`: `#A83416`
- `--accent-soft`: `rgba(201, 65, 30, 0.08)`

### Dark Mode
- `--bg-canvas`: `#0D0D0E` (deep architectural charcoal)
- `--bg-surface`: `#151517` (elevated catalog surface)
- `--bg-subtle`: `#1E1E21` (recessed input/toolbar surface)
- `--border-hairline`: `#2A2A2E` (1px structural grid lines)
- `--border-strong`: `#F4F4F0` (active selection & primary frames)
- `--text-primary`: `#F4F4F0` (crisp off-white ink)
- `--text-secondary`: `#A1A1AA` (metadata & descriptions)
- `--text-muted`: `#8E8E96` (labels & secondary metadata, >5.1:1)
- `--accent`: `#F0643C` (warm vermilion for dark mode, >5.4:1 on `#151517`)
- `--accent-hover`: `#FF7A54`
- `--accent-soft`: `rgba(240, 100, 60, 0.14)`

## Typography

- **UI & Headings**: `IBM Plex Sans` — industrial, neutral, legible at both display and compact metadata sizes.
- **Paths, Branches & Code**: `IBM Plex Mono` — engineered tabular alignment for repository paths, file sizes, and CLI snippets.

## Layout & Identity Motif

- **Architectural 1px Grid**: Hairline borders define section boundaries and the numbered catalog grid (`01`, `02`, `03`), replacing heavy drop shadows and floating cards.
- **Radius Scale**: Sharp-editorial `2px` (`rounded-xs`) for tags/badges, `4px` (`rounded-sm`) for inputs/buttons, `6px` (`rounded-md`) for panels/modals. No pill-everything.
- **Motion (MOTION 1)**: Fast, restrained hover and state transitions (`150ms ease`), strictly respecting `prefers-reduced-motion: reduce`.