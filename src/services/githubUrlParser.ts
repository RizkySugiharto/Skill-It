import type { ParsedGitHubUrl } from '../types/skill';

/**
 * Parses flexible GitHub repository inputs:
 * - https://github.com/owner/repo
 * - https://github.com/owner/repo.git
 * - https://github.com/owner/repo/tree/main/skills/frontend
 * - https://github.com/owner/repo/blob/main/skills/my-skill/SKILL.md
 * - owner/repo
 */
export function parseGitHubInput(raw: string): ParsedGitHubUrl | null {
  const input = raw.trim();
  if (!input) return null;

  // Shorthand: owner/repo (optionally with trailing slash)
  const shorthandMatch = input.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?\/?$/);
  if (shorthandMatch) {
    return {
      owner: shorthandMatch[1],
      repo: shorthandMatch[2],
    };
  }

  let urlStr = input;
  if (!/^https?:\/\//i.test(urlStr)) {
    if (urlStr.startsWith('github.com/')) {
      urlStr = `https://${urlStr}`;
    } else {
      return null;
    }
  }

  try {
    const url = new URL(urlStr);
    if (!/^(www\.)?github\.com$/i.test(url.hostname)) {
      return null;
    }

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;

    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');

    if (parts.length >= 4 && (parts[2] === 'tree' || parts[2] === 'blob')) {
      const branch = decodeURIComponent(parts[3]);
      let subpathParts = parts.slice(4).map((p) => decodeURIComponent(p));

      // If URL pointed to a file (blob), use its parent directory
      if (parts[2] === 'blob' && subpathParts.length > 0) {
        subpathParts = subpathParts.slice(0, -1);
      }

      const initialSubpath = subpathParts.join('/');
      return {
        owner,
        repo,
        branch,
        initialSubpath: initialSubpath || undefined,
      };
    }

    return { owner, repo };
  } catch {
    return null;
  }
}

export function normalizeDirPath(dir: string): string {
  return dir
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}