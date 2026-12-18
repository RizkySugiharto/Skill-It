import React from 'react';
import { Check, Folder, FileCode2, Eye, HardDrive } from 'lucide-react';
import type { DiscoveredSkill } from '../types/skill';
import { formatBytes } from '../utils/frontmatter';

interface SkillCardProps {
  index: number;
  skill: DiscoveredSkill;
  selected: boolean;
  onToggleSelect: (skillId: string) => void;
  onPreview: (skill: DiscoveredSkill) => void;
}

export const SkillCard: React.FC<SkillCardProps> = ({
  index,
  skill,
  selected,
  onToggleSelect,
  onPreview,
}) => {
  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <article
      className="flex flex-col justify-between rounded-sm border p-4 transition-colors"
      style={{
        borderColor: selected ? 'var(--border-strong)' : 'var(--border-hairline)',
        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
      }}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`Select skill ${skill.name} for ZIP archive`}
            onClick={() => onToggleSelect(skill.id)}
            className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
          >
            <span
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border transition-colors"
              style={{
                borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                backgroundColor: selected ? 'var(--accent)' : 'var(--bg-canvas)',
                color: '#ffffff',
              }}
            >
              {selected && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="shrink-0 font-mono text-[11px] tabular-nums"
                  style={{ color: selected ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {indexLabel}
                </span>
                <span
                  className="truncate text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                  title={skill.name}
                >
                  {skill.name}
                </span>
              </span>
              <span
                className="mt-1 flex min-w-0 items-center gap-1.5 font-mono text-[11px]"
                style={{ color: 'var(--text-muted)' }}
              >
                <Folder className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span className="truncate" title={skill.dirPath || '(repo root)'}>
                  {skill.dirPath || '(repo root)'}
                </span>
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onPreview(skill)}
            aria-label={`Inspect files in ${skill.name}`}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-xs border px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect</span>
          </button>
        </div>

        <p
          className="mt-3 line-clamp-2 text-xs leading-relaxed [overflow-wrap:anywhere]"
          style={{ color: 'var(--text-secondary)' }}
          title={skill.description || undefined}
        >
          {skill.description ||
            (skill.metadataLoaded
              ? 'No description found in SKILL.md frontmatter.'
              : 'Loading SKILL.md metadata...')}
        </p>
      </div>

      <div
        className="mt-4 flex items-center justify-between gap-2 border-t pt-2.5 font-mono text-[11px] tabular-nums"
        style={{
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="inline-flex shrink-0 items-center gap-1">
          <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {skill.files.length.toLocaleString()} {skill.files.length === 1 ? 'file' : 'files'}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1">
          <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{formatBytes(skill.totalSize)}</span>
        </span>
      </div>
    </article>
  );
};