import JSZip from 'jszip';
import type { DiscoveredSkill, ZipBuildResult, ZipProgress } from '../types/skill';
import { fetchFileBuffer } from './githubApi';

interface FetchTask {
  zipPath: string;
  repoPath: string;
}

/**
 * Resolves ZIP root folder names for selected skills.
 * Places each skill folder directly at the ZIP root (e.g. "my-skill/SKILL.md").
 * If two selected skills share the same folder name, disambiguates them cleanly.
 */
export function resolveZipFolderNames(skills: DiscoveredSkill[]) {
  const counts = new Map<string, number>();
  for (const s of skills) {
    const key = s.folderName.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const used = new Set<string>();
  return skills.map((skill) => {
    const base = skill.folderName;
    const isDuplicate = (counts.get(base.toLowerCase()) ?? 0) > 1;

    if (!isDuplicate && !used.has(base.toLowerCase())) {
      used.add(base.toLowerCase());
      return {
        skill,
        originalFolder: base,
        zipFolder: base,
        renamed: false,
      };
    }

    // Try prefixing with immediate parent folder name, then numeric suffix
    const parentSegment =
      skill.parentDir && skill.parentDir !== '(root)'
        ? skill.parentDir.split('/').pop() ?? ''
        : '';
    let candidate = parentSegment ? `${parentSegment}-${base}` : base;
    let counter = 2;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${base}-${counter}`;
      counter++;
    }
    used.add(candidate.toLowerCase());

    return {
      skill,
      originalFolder: base,
      zipFolder: candidate,
      renamed: candidate !== base,
    };
  });
}

/**
 * Concurrently fetches all files for the selected skills and bundles them into a client-side ZIP.
 */
export async function buildSkillsZip(params: {
  owner: string;
  repo: string;
  branch: string;
  skills: DiscoveredSkill[];
  token?: string;
  isPrivate?: boolean;
  onProgress?: (progress: ZipProgress) => void;
}): Promise<ZipBuildResult> {
  const { owner, repo, branch, skills, token, isPrivate, onProgress } = params;
  const resolved = resolveZipFolderNames(skills);

  const tasks: FetchTask[] = [];
  for (const entry of resolved) {
    for (const file of entry.skill.files) {
      tasks.push({
        zipPath: `${entry.zipFolder}/${file.relativePath}`,
        repoPath: file.repoPath,
      });
    }
  }

  const zip = new JSZip();
  const totalFiles = tasks.length;
  let completedFiles = 0;

  onProgress?.({ phase: 'fetching', completedFiles: 0, totalFiles });

  const CONCURRENCY = 6;
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const idx = nextIndex++;
      const task = tasks[idx];
      const buffer = await fetchFileBuffer(owner, repo, branch, task.repoPath, {
        token,
        isPrivate,
      });
      zip.file(task.zipPath, buffer);
      completedFiles++;
      onProgress?.({
        phase: 'fetching',
        completedFiles,
        totalFiles,
        currentFile: task.zipPath,
      });
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, () => worker());
  await Promise.all(workers);

  onProgress?.({ phase: 'zipping', completedFiles: totalFiles, totalFiles });

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  onProgress?.({ phase: 'done', completedFiles: totalFiles, totalFiles });

  const filename =
    skills.length === 1
      ? `${resolved[0].zipFolder}.zip`
      : `${repo}-skills-${skills.length}.zip`;

  return {
    blob,
    filename,
    folderMappings: resolved.map((r) => ({
      skillId: r.skill.id,
      originalFolder: r.originalFolder,
      zipFolder: r.zipFolder,
      renamed: r.renamed,
    })),
    totalFiles,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}