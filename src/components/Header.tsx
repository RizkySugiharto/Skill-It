import React, { useEffect, useState } from 'react';
import { FolderGit2, KeyRound, ShieldCheck, X, ExternalLink, AlertCircle, Sun, Moon } from 'lucide-react';
import type { GitHubRateLimit } from '../types/skill';

export type ThemeMode = 'light' | 'dark';

interface HeaderProps {
  token: string;
  onTokenChange: (token: string) => void;
  rateLimit: GitHubRateLimit | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  token,
  onTokenChange,
  rateLimit,
  theme,
  onToggleTheme,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [draftToken, setDraftToken] = useState(token);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const openModal = () => {
    setDraftToken(token);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onTokenChange(draftToken.trim());
    setModalOpen(false);
  };

  const handleClear = () => {
    setDraftToken('');
    onTokenChange('');
    setModalOpen(false);
  };

  const isLowLimit = rateLimit !== null && rateLimit.remaining <= 5;

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-xs"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent)',
              }}
            >
              <FolderGit2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className="text-base font-semibold tracking-tight sm:text-lg"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Skill-It
                </h1>
                <span
                  className="rounded-xs border px-2 py-0.5 font-mono text-[11px] font-medium"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  GitHub to AI Skills
                </span>
              </div>
              <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                Paste any GitHub link to find and download AI skills as a ready-to-use ZIP
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {rateLimit && (
              <div
                title={`Resets at ${new Date(rateLimit.reset * 1000).toLocaleTimeString()}`}
                className="hidden items-center gap-1.5 rounded-sm border px-2.5 py-2 font-mono text-xs tabular-nums sm:flex"
                style={{
                  borderColor: isLowLimit ? 'var(--warn-border)' : 'var(--border-hairline)',
                  backgroundColor: isLowLimit ? 'var(--warn-bg)' : 'var(--bg-surface)',
                  color: isLowLimit ? 'var(--warn-text)' : 'var(--text-secondary)',
                }}
              >
                {isLowLimit && <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>
                  API:{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {rateLimit.remaining.toLocaleString()}
                  </strong>
                  /{rateLimit.limit.toLocaleString()}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={openModal}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: token ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: token ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: token ? 'var(--accent)' : 'var(--text-primary)',
              }}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{token ? 'Token Active' : 'GitHub Token'}</span>
            </button>
          </div>
        </div>
      </header>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="token-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(17, 17, 19, 0.65)' }}
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-md border p-6"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-sm border"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--accent)',
                  }}
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="token-modal-title" className="text-base font-semibold">
                    GitHub Personal Access Token
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Stored locally in this browser only
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close token settings"
                className="flex h-9 w-9 items-center justify-center rounded-sm border transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <p>
                  Unauthenticated GitHub API requests are capped at{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>60/hour</strong>. A token raises
                  this to <strong style={{ color: 'var(--text-primary)' }}>5,000/hour</strong> and
                  unlocks private repositories.
                </p>
                <p style={{ color: 'var(--text-muted)' }}>
                  Requests go directly from your browser to{' '}
                  <code style={{ color: 'var(--text-primary)' }}>api.github.com</code>.
                </p>
              </div>

              <div>
                <label
                  htmlFor="github-pat-input"
                  className="mb-1.5 block text-xs font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Personal Access Token (classic or fine-grained)
                </label>
                <input
                  id="github-pat-input"
                  type="password"
                  value={draftToken}
                  onChange={(e) => setDraftToken(e.target.value)}
                  placeholder="ghp_... or github_pat_..."
                  className="w-full rounded-sm border px-3.5 py-2.5 text-sm"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium underline underline-offset-4"
                  style={{ color: 'var(--accent)' }}
                >
                  <span>Create token on GitHub</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>

                <div className="flex items-center gap-2">
                  {token && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="min-h-[36px] rounded-sm border px-3 py-1.5 text-xs font-medium"
                      style={{
                        borderColor: 'var(--danger-border)',
                        backgroundColor: 'var(--danger-bg)',
                        color: 'var(--danger-text)',
                      }}
                    >
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[36px] rounded-sm border px-3 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[36px] rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-inverse)',
                      color: 'var(--text-inverse)',
                    }}
                  >
                    Save Token
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};