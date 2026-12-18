import type { DiscoveredSkill, GitHubTreeItem, SkillFile } from '../types/skill';
import { normalizeDirPath } from './githubUrlParser';

/**
 * Checks whether a skill directory path matches at least one of the user's target directories.
 * If targetDirs is empty, all skills match.
 */
export function matchesTargetDirectories(skillDirPath: string, targetDirs: string[]): boolean {
  if (targetDirs.length === 0) return true;

  const normalizedSkill = normalizeDirPath(skillDirPath).toLowerCase();

  return targetDirs.some((rawTarget) => {
    const target = normalizeDirPath(rawTarget).toLowerCase();
    if (!target || target === '.') return true;
    return normalizedSkill === target || normalizedSkill.startsWith(`${target}/`);
  });
}

/**
 * Returns true if any directory segment in a file path starts with "." (e.g. ".claude/foo/SKILL.md").
 */
export function hasHiddenDirectory(filePath: string): boolean {
  const segments = filePath.split('/');
  for (let i = 0; i < segments.length - 1; i++) {
    if (segments[i].startsWith('.')) {
      return true;
    }
  }
  return false;
}

/**
 * Scans a recursive GitHub tree for directories containing a SKILL.md file.
 * Excludes any blobs located inside hidden directories (segments starting with ".").
 * Groups all descendant blobs under each skill directory into a DiscoveredSkill.
 */
export function analyzeTreeForSkills(
  tree: GitHubTreeItem[],
  repoName: string
): DiscoveredSkill[] {
  const blobs = tree.filter(
    (item) => item.type === 'blob' && !hasHiddenDirectory(item.path)
  );

  // Find every SKILL.md (case-insensitive filename match, e.g. SKILL.md or skill.md)
  const skillMdItems = blobs.filter((item) => {
    const fileName = item.path.split('/').pop() ?? '';
    return fileName.toLowerCase() === 'skill.md';
  });

  // Deduplicate by directory path
  const seenDirs = new Set<string>();
  const skills: DiscoveredSkill[] = [];

  for (const mdItem of skillMdItems) {
    const lastSlash = mdItem.path.lastIndexOf('/');
    const dirPath = lastSlash === -1 ? '' : mdItem.path.slice(0, lastSlash);

    if (seenDirs.has(dirPath)) continue;
    seenDirs.add(dirPath);

    const prefix = dirPath === '' ? '' : `${dirPath}/`;
    const folderName =
      dirPath === '' ? repoName : dirPath.slice(dirPath.lastIndexOf('/') + 1);
    const parentDir =
      dirPath === ''
        ? '(root)'
        : dirPath.includes('/')
          ? dirPath.slice(0, dirPath.lastIndexOf('/'))
          : '(root)';

    const files: SkillFile[] = [];
    let totalSize = 0;

    for (const blob of blobs) {
      if (dirPath === '' || blob.path.startsWith(prefix)) {
        const relativePath = dirPath === '' ? blob.path : blob.path.slice(prefix.length);
        const size = blob.size ?? 0;
        files.push({
          repoPath: blob.path,
          relativePath,
          sha: blob.sha,
          size,
        });
        totalSize += size;
      }
    }

    // Sort files: SKILL.md first, then alphabetical
    files.sort((a, b) => {
      if (a.relativePath.toLowerCase() === 'skill.md') return -1;
      if (b.relativePath.toLowerCase() === 'skill.md') return 1;
      return a.relativePath.localeCompare(b.relativePath);
    });

    skills.push({
      id: dirPath || '.',
      dirPath,
      folderName,
      parentDir,
      skillMdPath: mdItem.path,
      files,
      totalSize,
      name: folderName,
      metadataLoaded: false,
    });
  }

  skills.sort((a, b) => a.dirPath.localeCompare(b.dirPath));
  return skills;
}

/**
 * Returns unique parent directories discovered across all skills (useful for quick directory filter chips).
 */
export function extractSkillParentDirectories(skills: DiscoveredSkill[]): string[] {
  const dirs = new Set<string>();
  for (const skill of skills) {
    if (skill.parentDir && skill.parentDir !== '(root)') {
      dirs.add(skill.parentDir);
    }
  }
  return Array.from(dirs).sort();
}