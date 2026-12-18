import React, { useState } from 'react';
import { Download, Loader2, CheckCircle2, Copy, Check, Archive } from 'lucide-react';
import type { DiscoveredSkill, ZipBuildResult, ZipProgress } from '../types/skill';
import { resolveZipFolderNames } from '../services/zipBuilder';
import { formatBytes } from '../utils/frontmatter';

interface DownloadBarProps {
  selectedSkills: DiscoveredSkill[];
  zipProgress: ZipProgress | null;
  lastZipResult: ZipBuildResult | null;
  onDownloadZip: () => void;
}

export const DownloadBar: React.FC<DownloadBarProps> = ({
  selectedSkills,
  zipProgress,
  lastZipResult,
  onDownloadZip,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const totalFiles = selectedSkills.reduce((acc, s) => acc + s.files.length, 0);
  const totalBytes = selectedSkills.reduce((acc, s) => acc + s.totalSize, 0);
  const folderPreview = resolveZipFolderNames(selectedSkills);
  const renamedItems = folderPreview.filter((f) => f.renamed);

  const isWorking =
    zipProgress !== null && (zipProgress.phase === 'fetching' || zipProgress.phase === 'zipping');

  const extractSnippet = lastZipResult
    ? `unzip "${lastZipResult.filename}" -d .claude/skills/`
    : 'unzip skills.zip -d .claude/skills/';

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(extractSnippet);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  if (selectedSkills.length === 0 && !lastZipResult) return null;

  const progressPct =
    zipProgress && zipProgress.totalFiles > 0
      ? Math.min(100, Math.round((zipProgress.completedFiles / zipProgress.totalFiles) * 100))
      : 0;

  return (
    <div className="sticky bottom-4 z-20 mx-auto mt-6 max-w-6xl">
      <div
        className="rounded-md border p-4 sm:px-5"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <Archive className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span className="text-sm font-semibold">
                {selectedSkills.length.toLocaleString()}{' '}
                {selectedSkills.length === 1 ? 'skill' : 'skills'} selected
              </span>
              <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                · {totalFiles.toLocaleString()} {totalFiles === 1 ? 'file' : 'files'} ·{' '}
                {formatBytes(totalBytes)}
              </span>
            </div>

            {selectedSkills.length > 0 && (
              <p
                className="truncate font-mono text-[11px]"
                style={{ color: 'var(--text-muted)' }}
                title={folderPreview.map((item) => `${item.zipFolder}/`).join(', ')}
              >
                ZIP root folders:{' '}
                <span style={{ color: 'var(--text-primary)' }}>
                  {folderPreview.map((item) => `${item.zipFolder}/`).join(', ')}
                </span>
              </p>
            )}

            {renamedItems.length > 0 && (
              <p
                className="font-mono text-[11px] [overflow-wrap:anywhere]"
                style={{ color: 'var(--warn-text)' }}
              >
                Folder name collision resolved automatically:{' '}
                {renamedItems.map((r) => `${r.originalFolder} -> ${r.zipFolder}/`).join(', ')}
              </p>
            )}
          </div>

          {selectedSkills.length > 0 && (
            <button
              type="button"
              disabled={isWorking}
              onClick={onDownloadZip}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
              }}
            >
              {isWorking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>
                    {zipProgress?.phase === 'zipping'
                      ? 'Compressing ZIP...'
                      : `Fetching (${zipProgress?.completedFiles ?? 0}/${zipProgress?.totalFiles ?? totalFiles})`}
                  </span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Skills ZIP</span>
                </>
              )}
            </button>
          )}
        </div>

        {isWorking && zipProgress && zipProgress.totalFiles > 0 && (
          <div className="mt-3">
            <div
              className="h-1.5 w-full overflow-hidden rounded-xs"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
            {zipProgress.currentFile && (
              <p className="mt-1 truncate font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {zipProgress.currentFile}
              </p>
            )}
          </div>
        )}

        {lastZipResult && !isWorking && (
          <div
            className="mt-3 flex flex-col justify-between gap-2 rounded-sm border px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
            style={{
              borderColor: 'var(--ok-border)',
              backgroundColor: 'var(--ok-bg)',
              color: 'var(--ok-text)',
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                Downloaded <strong>{lastZipResult.filename}</strong> ({lastZipResult.totalFiles.toLocaleString()}{' '}
                {lastZipResult.totalFiles === 1 ? 'file' : 'files'} bundled in browser)
              </span>
            </div>

            <div className="flex min-w-0 items-center gap-2">
              <code
                className="min-w-0 max-w-full truncate rounded-xs border px-2 py-1 font-mono text-[11px]"
                title={extractSnippet}
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                {extractSnippet}
              </code>
              <button
                type="button"
                onClick={handleCopySnippet}
                aria-label="Copy extract command"
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-xs border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                {copiedCmd ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};