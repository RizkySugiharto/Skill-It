import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ExternalLink, FolderCheck } from 'lucide-react';
import type {
  DiscoveredSkill,
  GitHubRateLimit,
  SkillFile,
  ZipBuildResult,
  ZipProgress,
} from './types/skill';
import { parseGitHubInput } from './services/githubUrlParser';
import {
  fetchFileText,
  fetchRecursiveTree,
  fetchRepoBranches,
  fetchRepoMetadata,
  type RepoMetadata,
} from './services/githubApi';
import {
  analyzeTreeForSkills,
  extractSkillParentDirectories,
  matchesTargetDirectories,
} from './services/skillAnalyzer';
import { parseSkillFrontmatter } from './utils/frontmatter';
import { buildSkillsZip, triggerBlobDownload } from './services/zipBuilder';
import { Header, type ThemeMode } from './components/Header';
import { RepoInputForm } from './components/RepoInputForm';
import { SkillGrid } from './components/SkillGrid';
import { SkillPreviewModal } from './components/SkillPreviewModal';
import { DownloadBar } from './components/DownloadBar';

const TOKEN_STORAGE_KEY = 'skillit_github_pat';
const THEME_STORAGE_KEY = 'skillit_theme';

function getInitialTheme(): ThemeMode {
  try {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [token, setToken] = useState<string>(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const [repoInput, setRepoInput] = useState('https://github.com/anthropics/skills');
  const [branch, setBranch] = useState('');
  const [branches, setBranches] = useState<string[]>([]);
  const [targetDirs, setTargetDirs] = useState<string[]>([]);

  const [repoMeta, setRepoMeta] = useState<RepoMetadata | null>(null);
  const [allSkills, setAllSkills] = useState<DiscoveredSkill[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [treeTruncated, setTreeTruncated] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<GitHubRateLimit | null>(null);

  const [previewSkillId, setPreviewSkillId] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<ZipProgress | null>(null);
  const [lastZipResult, setLastZipResult] = useState<ZipBuildResult | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleTokenChange = (nextToken: string) => {
    setToken(nextToken);
    try {
      if (nextToken) {
        localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const enrichSkillMetadata = useCallback(
    async (
      skillsToEnrich: DiscoveredSkill[],
      owner: string,
      repo: string,
      activeBranch: string,
      isPrivate: boolean,
      authToken: string
    ) => {
      const CONCURRENCY = 5;
      let cursor = 0;

      async function worker() {
        while (cursor < skillsToEnrich.length) {
          const idx = cursor++;
          const target = skillsToEnrich[idx];
          try {
            const raw = await fetchFileText(owner, repo, activeBranch, target.skillMdPath, {
              token: authToken,
              isPrivate,
            });
            const parsed = parseSkillFrontmatter(raw);
            const resolvedName =
              typeof parsed.frontmatter.name === 'string' && parsed.frontmatter.name.trim()
                ? parsed.frontmatter.name.trim()
                : target.folderName;
            const resolvedDesc =
              typeof parsed.frontmatter.description === 'string'
                ? parsed.frontmatter.description.trim()
                : undefined;

            setAllSkills((prev) =>
              prev.map((s) =>
                s.id === target.id
                  ? {
                      ...s,
                      name: resolvedName,
                      description: resolvedDesc,
                      frontmatter: parsed.frontmatter,
                      rawSkillMd: raw,
                      markdownBody: parsed.body,
                      metadataLoaded: true,
                    }
                  : s
              )
            );
          } catch {
            setAllSkills((prev) =>
              prev.map((s) => (s.id === target.id ? { ...s, metadataLoaded: true } : s))
            );
          }
        }
      }

      const workers = Array.from(
        { length: Math.min(CONCURRENCY, skillsToEnrich.length) },
        () => worker()
      );
      await Promise.all(workers);
    },
    []
  );

  const runAnalysis = useCallback(
    async (overrideBranch?: string) => {
      setError(null);
      setLastZipResult(null);

      const parsed = parseGitHubInput(repoInput);
      if (!parsed) {
        setError(
          'Enter a valid GitHub repository URL (e.g. https://github.com/owner/repo) or owner/repo shorthand.'
        );
        return;
      }

      setLoading(true);
      try {
        const metaRes = await fetchRepoMetadata(parsed.owner, parsed.repo, token);
        if (metaRes.rateLimit) setRateLimit(metaRes.rateLimit);

        const activeBranch =
          overrideBranch || branch || parsed.branch || metaRes.data.defaultBranch;

        if (!overrideBranch && !branch && parsed.branch) {
          setBranch(parsed.branch);
        } else if (!overrideBranch && !branch) {
          setBranch(metaRes.data.defaultBranch);
        }

        let dirsToUse = targetDirs;
        if (dirsToUse.length === 0 && parsed.initialSubpath && !overrideBranch) {
          dirsToUse = [parsed.initialSubpath];
          setTargetDirs(dirsToUse);
        }

        const [branchesRes, treeRes] = await Promise.all([
          fetchRepoBranches(parsed.owner, parsed.repo, token),
          fetchRecursiveTree(parsed.owner, parsed.repo, activeBranch, token),
        ]);

        if (branchesRes.data.length > 0) {
          setBranches(branchesRes.data);
        }
        if (treeRes.rateLimit) {
          setRateLimit(treeRes.rateLimit);
        }

        setRepoMeta({
          ...metaRes.data,
          defaultBranch: activeBranch,
        });
        setTreeTruncated(Boolean(treeRes.data.truncated));

        const discovered = analyzeTreeForSkills(treeRes.data.tree, metaRes.data.repo);
        setAllSkills(discovered);

        const initialSelected = new Set(
          discovered
            .filter((s) => matchesTargetDirectories(s.dirPath, dirsToUse))
            .map((s) => s.id)
        );
        setSelectedIds(initialSelected);

        void enrichSkillMetadata(
          discovered,
          metaRes.data.owner,
          metaRes.data.repo,
          activeBranch,
          metaRes.data.isPrivate,
          token
        );
      } catch (err) {
        setError((err as Error).message || 'Failed to analyze repository.');
      } finally {
        setLoading(false);
      }
    },
    [repoInput, branch, targetDirs, token, enrichSkillMetadata]
  );

  useEffect(() => {
    if (repoMeta && branch && branch !== repoMeta.defaultBranch) {
      void runAnalysis(branch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  const discoveredParentDirs = useMemo(
    () => extractSkillParentDirectories(allSkills),
    [allSkills]
  );

  const visibleSkills = useMemo(
    () => allSkills.filter((s) => matchesTargetDirectories(s.dirPath, targetDirs)),
    [allSkills, targetDirs]
  );

  const selectedSkills = useMemo(
    () => allSkills.filter((s) => selectedIds.has(s.id)),
    [allSkills, selectedIds]
  );

  const previewSkill = useMemo(
    () => allSkills.find((s) => s.id === previewSkillId) ?? null,
    [allSkills, previewSkillId]
  );

  const handleToggleSelect = (skillId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.add(skillId);
      }
      return next;
    });
  };

  const handleSelectMany = (skillIds: string[], select: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of skillIds) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  };

  const handleLoadFileContent = useCallback(
    async (file: SkillFile): Promise<string> => {
      const parsed = parseGitHubInput(repoInput);
      const owner = repoMeta?.owner ?? parsed?.owner;
      const repo = repoMeta?.repo ?? parsed?.repo;
      const activeBranch = branch || repoMeta?.defaultBranch || 'main';
      if (!owner || !repo) {
        throw new Error('Repository context missing.');
      }
      return fetchFileText(owner, repo, activeBranch, file.repoPath, {
        token,
        isPrivate: repoMeta?.isPrivate,
      });
    },
    [repoInput, repoMeta, branch, token]
  );

  const handleDownloadZip = async () => {
    const parsed = parseGitHubInput(repoInput);
    const owner = repoMeta?.owner ?? parsed?.owner;
    const repo = repoMeta?.repo ?? parsed?.repo;
    const activeBranch = branch || repoMeta?.defaultBranch || 'main';
    if (!owner || !repo || selectedSkills.length === 0) return;

    setError(null);
    try {
      const result = await buildSkillsZip({
        owner,
        repo,
        branch: activeBranch,
        skills: selectedSkills,
        token,
        isPrivate: repoMeta?.isPrivate,
        onProgress: setZipProgress,
      });
      triggerBlobDownload(result.blob, result.filename);
      setLastZipResult(result);
    } catch (err) {
      setError((err as Error).message || 'Failed to build ZIP archive.');
      setZipProgress(null);
    }
  };

  return (
    <div
      className="min-h-screen pb-28"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <Header
        token={token}
        onTokenChange={handleTokenChange}
        rateLimit={rateLimit}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        <section
          aria-label="How Skill-It works"
          className="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="max-w-2xl space-y-1.5">
            <h2
              className="text-xl font-semibold tracking-tight sm:text-2xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Get AI skills from any GitHub link in seconds.
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Skip downloading folders one by one. Paste any public or unlisted GitHub URL, pick
              the skills you want, and download a single ZIP ready to upload to Gemini or Claude.
            </p>
          </div>
          <ol
            className="flex shrink-0 flex-wrap items-center gap-2 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <li
              className="rounded-xs border px-2.5 py-1"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
            >
              1. Paste URL
            </li>
            <li
              className="rounded-xs border px-2.5 py-1"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
            >
              2. Pick skills
            </li>
            <li
              className="rounded-xs border px-2.5 py-1"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
            >
              3. Upload ZIP
            </li>
          </ol>
        </section>

        <RepoInputForm
          repoInput={repoInput}
          onRepoInputChange={(val) => {
            setRepoInput(val);
            setBranch('');
            setBranches([]);
          }}
          branch={branch}
          onBranchChange={setBranch}
          branches={branches}
          targetDirs={targetDirs}
          onTargetDirsChange={setTargetDirs}
          discoveredParentDirs={discoveredParentDirs}
          loading={loading}
          onAnalyze={(e) => {
            e?.preventDefault();
            void runAnalysis();
          }}
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-sm border p-4 text-sm"
            style={{
              borderColor: 'var(--danger-border)',
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger-text)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 [overflow-wrap:anywhere]">{error}</div>
          </div>
        )}

        {repoMeta && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-sm border px-4 py-2.5 text-xs"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <FolderCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span
                className="min-w-0 truncate font-semibold"
                style={{ color: 'var(--text-primary)' }}
                title={`${repoMeta.owner}/${repoMeta.repo}`}
              >
                {repoMeta.owner}/{repoMeta.repo}
              </span>
              <span
                className="max-w-[180px] shrink-0 truncate rounded-xs border px-1.5 py-0.5 font-mono text-[11px]"
                title={repoMeta.defaultBranch}
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {repoMeta.defaultBranch}
              </span>
              {repoMeta.description && (
                <span
                  className="hidden min-w-0 flex-1 truncate sm:inline"
                  style={{ color: 'var(--text-muted)' }}
                  title={repoMeta.description}
                >
                  · {repoMeta.description}
                </span>
              )}
            </div>
            <a
              href={repoMeta.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[32px] shrink-0 items-center gap-1 font-medium underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              <span>View on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {(allSkills.length > 0 || (repoMeta && !loading)) && (
          <SkillGrid
            skills={visibleSkills}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectMany={handleSelectMany}
            onPreview={(skill) => setPreviewSkillId(skill.id)}
            treeTruncated={treeTruncated}
            activeTargetDirs={targetDirs}
            totalUnfilteredCount={allSkills.length}
            loading={loading}
          />
        )}
      </main>

      <SkillPreviewModal
        skill={previewSkill}
        selected={previewSkill ? selectedIds.has(previewSkill.id) : false}
        onToggleSelect={handleToggleSelect}
        onClose={() => setPreviewSkillId(null)}
        onLoadFileContent={handleLoadFileContent}
      />

      <DownloadBar
        selectedSkills={selectedSkills}
        zipProgress={zipProgress}
        lastZipResult={lastZipResult}
        onDownloadZip={handleDownloadZip}
      />
    </div>
  );
}

export default App;