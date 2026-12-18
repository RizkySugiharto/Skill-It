import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  X,
  FileText,
  FolderOpen,
  CheckSquare,
  Square,
  Loader2,
  Code2,
  BookOpen,
} from 'lucide-react';
import type { DiscoveredSkill, SkillFile } from '../types/skill';
import { formatBytes } from '../utils/frontmatter';

interface SkillPreviewModalProps {
  skill: DiscoveredSkill | null;
  selected: boolean;
  onToggleSelect: (skillId: string) => void;
  onClose: () => void;
  onLoadFileContent: (file: SkillFile) => Promise<string>;
}

export const SkillPreviewModal: React.FC<SkillPreviewModalProps> = ({
  skill,
  selected,
  onToggleSelect,
  onClose,
  onLoadFileContent,
}) => {
  const [activeFile, setActiveFile] = useState<SkillFile | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');

  useEffect(() => {
    if (!skill) {
      setActiveFile(null);
      setFileContent('');
      return;
    }

    const primaryMd =
      skill.files.find((f) => f.relativePath.toLowerCase() === 'skill.md') ?? skill.files[0];

    if (primaryMd) {
      setActiveFile(primaryMd);
      if (
        primaryMd.relativePath.toLowerCase() === 'skill.md' &&
        skill.rawSkillMd !== undefined
      ) {
        setFileContent(skill.rawSkillMd);
        setLoadingFile(false);
      } else {
        setLoadingFile(true);
        onLoadFileContent(primaryMd)
          .then((text) => setFileContent(text))
          .catch((err) => setFileContent(`Error loading file: ${(err as Error).message}`))
          .finally(() => setLoadingFile(false));
      }
    }
  }, [skill, onLoadFileContent]);

  useEffect(() => {
    if (!skill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [skill, onClose]);

  if (!skill) return null;

  const handleSelectFile = async (file: SkillFile) => {
    setActiveFile(file);
    setLoadingFile(true);
    try {
      if (
        file.relativePath.toLowerCase() === 'skill.md' &&
        skill.rawSkillMd !== undefined
      ) {
        setFileContent(skill.rawSkillMd);
      } else {
        const text = await onLoadFileContent(file);
        setFileContent(text);
      }
    } catch (err) {
      setFileContent(`Error loading file: ${(err as Error).message}`);
    } finally {
      setLoadingFile(false);
    }
  };

  const isSkillMd = activeFile?.relativePath.toLowerCase() === 'skill.md';
  const markdownToRender =
    isSkillMd && skill.markdownBody !== undefined ? skill.markdownBody : fileContent;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(17, 17, 19, 0.65)' }}
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-md border"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-subtle)',
          }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="skill-preview-title"
                className="truncate text-base font-semibold"
                title={skill.name}
              >
                {skill.name}
              </h2>
              <span
                className="max-w-full shrink-0 truncate rounded-xs border px-2 py-0.5 font-mono text-[11px]"
                title={`${skill.folderName}/`}
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                {skill.folderName}/
              </span>
            </div>
            <p
              className="truncate font-mono text-xs tabular-nums"
              style={{ color: 'var(--text-muted)' }}
              title={skill.dirPath || '(repo root)'}
            >
              {skill.dirPath || '(repo root)'} · {skill.files.length.toLocaleString()}{' '}
              {skill.files.length === 1 ? 'file' : 'files'} · {formatBytes(skill.totalSize)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSelect(skill.id)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: selected ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: selected ? 'var(--accent)' : 'var(--bg-surface)',
                color: selected ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              {selected ? (
                <>
                  <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Selected for ZIP</span>
                </>
              ) : (
                <>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Select Skill</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close skill preview"
              className="flex h-9 w-9 items-center justify-center rounded-sm border transition-colors"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
          <aside
            aria-label="Bundled skill files"
            className="overflow-y-auto border-b p-3 md:col-span-4 md:border-b-0 md:border-r"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            <div
              className="mb-2 flex items-center gap-1.5 px-2 font-mono text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              <FolderOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>Bundled Files ({skill.files.length})</span>
            </div>
            <ul className="space-y-1">
              {skill.files.map((file) => {
                const isActive = activeFile?.repoPath === file.repoPath;
                return (
                  <li key={file.repoPath}>
                    <button
                      type="button"
                      onClick={() => handleSelectFile(file)}
                      className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-xs border px-2.5 py-2 text-left text-xs transition-colors"
                      style={{
                        borderColor: isActive ? 'var(--border-strong)' : 'transparent',
                        backgroundColor: isActive ? 'var(--bg-surface)' : 'transparent',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate font-mono" title={file.relativePath}>
                          {file.relativePath}
                        </span>
                      </span>
                      <span
                        className="shrink-0 font-mono text-[10px] tabular-nums"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {formatBytes(file.size)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="flex min-h-0 flex-col md:col-span-8">
            <div
              className="flex items-center justify-between gap-2 border-b px-4 py-2"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              <span
                className="min-w-0 flex-1 truncate font-mono text-xs"
                style={{ color: 'var(--text-secondary)' }}
                title={activeFile ? `${skill.folderName}/${activeFile.relativePath}` : undefined}
              >
                {activeFile ? `${skill.folderName}/${activeFile.relativePath}` : 'No file selected'}
              </span>

              {activeFile && activeFile.relativePath.toLowerCase().endsWith('.md') && (
                <div
                  className="flex shrink-0 items-center rounded-xs border p-0.5"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('rendered')}
                    aria-pressed={viewMode === 'rendered'}
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-xs px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: viewMode === 'rendered' ? 'var(--bg-surface)' : 'transparent',
                      color:
                        viewMode === 'rendered' ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    <span>Rendered</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('raw')}
                    aria-pressed={viewMode === 'raw'}
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-xs px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: viewMode === 'raw' ? 'var(--bg-surface)' : 'transparent',
                      color: viewMode === 'raw' ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <Code2 className="h-3 w-3" aria-hidden="true" />
                    <span>Raw</span>
                  </button>
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {loadingFile ? (
                <div
                  className="flex h-full items-center justify-center gap-2 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <span>Loading file from GitHub...</span>
                </div>
              ) : activeFile &&
                activeFile.relativePath.toLowerCase().endsWith('.md') &&
                viewMode === 'rendered' ? (
                <article
                  className="space-y-4 text-sm leading-relaxed [overflow-wrap:anywhere] [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:border-b [&_h2]:pb-1.5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-sm [&_pre]:border [&_pre]:p-3.5 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdownToRender}</ReactMarkdown>
                </article>
              ) : (
                <pre
                  className="overflow-x-auto rounded-sm border p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {fileContent}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};