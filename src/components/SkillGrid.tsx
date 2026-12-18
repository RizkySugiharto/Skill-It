import React, { useMemo, useState } from 'react';
import { Search, CheckSquare, Square, Layers, AlertTriangle } from 'lucide-react';
import type { DiscoveredSkill } from '../types/skill';
import { SkillCard } from './SkillCard';

interface SkillGridProps {
  skills: DiscoveredSkill[];
  selectedIds: Set<string>;
  onToggleSelect: (skillId: string) => void;
  onSelectMany: (skillIds: string[], select: boolean) => void;
  onPreview: (skill: DiscoveredSkill) => void;
  treeTruncated?: boolean;
  activeTargetDirs: string[];
  totalUnfilteredCount: number;
  loading?: boolean;
}

export const SkillGrid: React.FC<SkillGridProps> = ({
  skills,
  selectedIds,
  onToggleSelect,
  onSelectMany,
  onPreview,
  treeTruncated,
  activeTargetDirs,
  totalUnfilteredCount,
  loading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.folderName.toLowerCase().includes(q) ||
        s.dirPath.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q))
    );
  }, [skills, searchQuery]);

  const allFilteredSelected =
    filteredSkills.length > 0 && filteredSkills.every((s) => selectedIds.has(s.id));

  return (
    <section aria-label="Discovered skills catalog" className="space-y-4">
      {treeTruncated && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-sm border p-3.5 text-xs"
          style={{
            borderColor: 'var(--warn-border)',
            backgroundColor: 'var(--warn-bg)',
            color: 'var(--warn-text)',
          }}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            GitHub&apos;s recursive tree response was truncated for this repository. Narrow results
            by specifying <strong>Target Directories</strong> above.
          </p>
        </div>
      )}

      <div
        className="flex flex-col justify-between gap-3 rounded-sm border p-3.5 sm:flex-row sm:items-center"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            <Layers className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <span>
              {filteredSkills.length.toLocaleString()}{' '}
              {filteredSkills.length === 1 ? 'Skill' : 'Skills'} Found
            </span>
          </span>
          {activeTargetDirs.length > 0 && (
            <span
              className="max-w-full rounded-xs border px-2 py-0.5 font-mono text-xs tabular-nums [overflow-wrap:anywhere]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Filtered from {totalUnfilteredCount.toLocaleString()} total across{' '}
              {activeTargetDirs.length.toLocaleString()}{' '}
              {activeTargetDirs.length === 1 ? 'directory' : 'directories'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-60 sm:flex-initial">
            <label htmlFor="skill-filter-input" className="sr-only">
              Filter discovered skills
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              id="skill-filter-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills..."
              className="min-h-[36px] w-full rounded-sm border py-1.5 pl-8 pr-3 text-xs"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <button
            type="button"
            disabled={filteredSkills.length === 0 || loading}
            onClick={() =>
              onSelectMany(
                filteredSkills.map((s) => s.id),
                !allFilteredSelected
              )
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {allFilteredSelected ? (
              <>
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unselect All</span>
              </>
            ) : (
              <>
                <CheckSquare className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Select All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {filteredSkills.length === 0 ? (
        <div
          className="rounded-sm border border-dashed p-10 text-center"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            No matching <code className="font-mono">SKILL.md</code> directories in current view.
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            {searchQuery
              ? 'Clear the search filter to show all skills in this selection.'
              : 'Adjust target directories or scan another branch.'}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 inline-flex min-h-[36px] items-center rounded-sm border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              Reset search filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill, idx) => (
            <SkillCard
              key={skill.id}
              index={idx}
              skill={skill}
              selected={selectedIds.has(skill.id)}
              onToggleSelect={onToggleSelect}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}
    </section>
  );
};