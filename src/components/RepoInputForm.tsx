import React, { useState } from 'react';
import { Search, FolderPlus, X, GitBranch, Loader2, Compass } from 'lucide-react';
import { normalizeDirPath } from '../services/githubUrlParser';

interface RepoInputFormProps {
  repoInput: string;
  onRepoInputChange: (val: string) => void;
  branch: string;
  onBranchChange: (branch: string) => void;
  branches: string[];
  targetDirs: string[];
  onTargetDirsChange: (dirs: string[]) => void;
  discoveredParentDirs: string[];
  loading: boolean;
  onAnalyze: (e?: React.FormEvent) => void;
}

const SAMPLE_REPOS = [
  {
    label: 'anthropics/skills',
    url: 'https://github.com/anthropics/skills',
    dirs: [] as string[],
  },
  {
    label: 'ComposioHQ/awesome-claude-skills',
    url: 'https://github.com/ComposioHQ/awesome-claude-skills',
    dirs: [] as string[],
  },
];

export const RepoInputForm: React.FC<RepoInputFormProps> = ({
  repoInput,
  onRepoInputChange,
  branch,
  onBranchChange,
  branches,
  targetDirs,
  onTargetDirsChange,
  discoveredParentDirs,
  loading,
  onAnalyze,
}) => {
  const [dirInput, setDirInput] = useState('');

  const addDirectoriesFromText = (rawText: string) => {
    const parts = rawText
      .split(',')
      .map((s) => normalizeDirPath(s))
      .filter((s) => s.length > 0 && s !== '.');

    if (parts.length === 0) return;

    const existingLower = new Set(targetDirs.map((d) => d.toLowerCase()));
    const next = [...targetDirs];
    for (const p of parts) {
      if (!existingLower.has(p.toLowerCase())) {
        existingLower.add(p.toLowerCase());
        next.push(p);
      }
    }
    onTargetDirsChange(next);
  };

  const handleAddDirClick = () => {
    if (!dirInput.trim()) return;
    addDirectoriesFromText(dirInput);
    setDirInput('');
  };

  const handleDirKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddDirClick();
    }
  };

  const removeDir = (dirToRemove: string) => {
    onTargetDirsChange(targetDirs.filter((d) => d !== dirToRemove));
  };

  const toggleSuggestedDir = (dir: string) => {
    const norm = normalizeDirPath(dir);
    if (!norm) return;
    const exists = targetDirs.some((d) => d.toLowerCase() === norm.toLowerCase());
    if (exists) {
      onTargetDirsChange(targetDirs.filter((d) => d.toLowerCase() !== norm.toLowerCase()));
    } else {
      onTargetDirsChange([...targetDirs, norm]);
    }
  };

  return (
    <section
      aria-label="Repository configuration"
      className="rounded-md border p-5 sm:p-6"
      style={{
        borderColor: 'var(--border-hairline)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <form onSubmit={onAnalyze} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <label
              htmlFor="repo-url-input"
              className="mb-1.5 block font-mono text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              GitHub Link
            </label>
            <input
              id="repo-url-input"
              type="text"
              value={repoInput}
              onChange={(e) => onRepoInputChange(e.target.value)}
              placeholder="Paste any GitHub URL, e.g. https://github.com/anthropics/skills"
              className="min-h-[42px] w-full rounded-sm border px-3.5 py-2.5 text-sm"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
              required
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="branch-input"
              className="mb-1.5 block font-mono text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Branch (optional)
            </label>
            <div className="relative flex items-center">
              <GitBranch
                className="pointer-events-none absolute left-3 h-4 w-4"
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
              {branches.length > 0 ? (
                <select
                  id="branch-input"
                  value={branch}
                  onChange={(e) => onBranchChange(e.target.value)}
                  className="min-h-[42px] w-full rounded-sm border py-2.5 pl-9 pr-3 font-mono text-sm"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {!branches.includes(branch) && branch && (
                    <option value={branch}>{branch}</option>
                  )}
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="branch-input"
                  type="text"
                  value={branch}
                  onChange={(e) => onBranchChange(e.target.value)}
                  placeholder="auto (default)"
                  className="min-h-[42px] w-full rounded-sm border py-2.5 pl-9 pr-3 font-mono text-sm"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="target-dirs-input"
              className="font-mono text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Specific Folders{' '}
              <span className="font-sans font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional: leave empty to scan everything)
              </span>
            </label>
            {targetDirs.length > 0 && (
              <button
                type="button"
                onClick={() => onTargetDirsChange([])}
                className="min-h-[32px] px-2 text-xs font-medium underline underline-offset-4"
                style={{ color: 'var(--text-secondary)' }}
              >
                Clear folder filter
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="target-dirs-input"
              type="text"
              value={dirInput}
              onChange={(e) => setDirInput(e.target.value)}
              onKeyDown={handleDirKeyDown}
              placeholder="e.g. skills, .claude/skills (press Enter to add)"
              className="min-h-[40px] flex-1 rounded-sm border px-3.5 py-2 text-sm"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="button"
              onClick={handleAddDirClick}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <FolderPlus className="h-4 w-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>Add Folder</span>
            </button>
          </div>

          {targetDirs.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {targetDirs.map((dir) => (
                <span
                  key={dir}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-xs border px-2.5 py-1 font-mono text-xs font-medium"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="min-w-0 truncate" title={dir}>
                    {dir}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDir(dir)}
                    aria-label={`Remove directory ${dir}`}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-xs"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {discoveredParentDirs.length > 0 && (
            <div className="pt-1">
              <span className="mr-2 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Detected skill parent folders:
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {discoveredParentDirs.map((dir) => {
                  const active = targetDirs.some(
                    (d) => d.toLowerCase() === dir.toLowerCase()
                  );
                  return (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => toggleSuggestedDir(dir)}
                      aria-pressed={active}
                      title={dir}
                      className="min-h-[32px] max-w-full truncate rounded-xs border px-2.5 py-1 font-mono text-xs transition-colors"
                      style={{
                        borderColor: active ? 'var(--border-strong)' : 'var(--border-hairline)',
                        backgroundColor: active ? 'var(--bg-inverse)' : 'var(--bg-canvas)',
                        color: active ? 'var(--text-inverse)' : 'var(--text-secondary)',
                      }}
                    >
                      {dir}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
              <Compass className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              Try an example:
            </span>
            {SAMPLE_REPOS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  onRepoInputChange(sample.url);
                  onTargetDirsChange(sample.dirs);
                }}
                className="min-h-[32px] rounded-xs border px-2.5 py-1 font-mono text-[11px] transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {sample.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !repoInput.trim()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
            }}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Finding Skills...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Find Skills</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};