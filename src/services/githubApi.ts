import type { GitHubRateLimit, GitHubTreeResponse } from '../types/skill';

const GITHUB_API_BASE = 'https://api.github.com';

export interface RepoMetadata {
  owner: string;
  repo: string;
  defaultBranch: string;
  description: string | null;
  isPrivate: boolean;
  stars: number;
  htmlUrl: string;
}

export interface ApiResult<T> {
  data: T;
  rateLimit: GitHubRateLimit | null;
}

function buildHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

function extractRateLimit(headers: Headers): GitHubRateLimit | null {
  const limit = headers.get('x-ratelimit-limit');
  const remaining = headers.get('x-ratelimit-remaining');
  const reset = headers.get('x-ratelimit-reset');
  if (limit && remaining && reset) {
    return {
      limit: Number(limit),
      remaining: Number(remaining),
      reset: Number(reset),
    };
  }
  return null;
}

async function handleApiError(res: Response, context: string): Promise<never> {
  let message = `${context} failed (${res.status})`;
  try {
    const body = await res.json();
    if (body?.message) {
      message = body.message;
    }
  } catch {
    // ignore JSON parse failure
  }

  if (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0') {
    const resetSec = Number(res.headers.get('x-ratelimit-reset') || '0');
    const resetTime = resetSec ? new Date(resetSec * 1000).toLocaleTimeString() : 'soon';
    throw new Error(
      `GitHub API rate limit exceeded. Add a GitHub Personal Access Token (PAT) in the top-right to increase the limit to 5,000 req/hr, or retry after ${resetTime}.`
    );
  }
  if (res.status === 404) {
    throw new Error(
      `${context}: Not found. Check the repository URL/branch, or add a GitHub Token if this is a private repository.`
    );
  }
  if (res.status === 401) {
    throw new Error('Invalid GitHub Personal Access Token. Please check your token and try again.');
  }

  throw new Error(message);
}

export async function fetchRepoMetadata(
  owner: string,
  repo: string,
  token?: string
): Promise<ApiResult<RepoMetadata>> {
  const res = await fetch(`${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
    headers: buildHeaders(token),
  });
  const rateLimit = extractRateLimit(res.headers);
  if (!res.ok) {
    await handleApiError(res, 'Repository lookup');
  }
  const json = await res.json();
  return {
    data: {
      owner: json.owner?.login ?? owner,
      repo: json.name ?? repo,
      defaultBranch: json.default_branch ?? 'main',
      description: json.description ?? null,
      isPrivate: Boolean(json.private),
      stars: Number(json.stargazers_count ?? 0),
      htmlUrl: json.html_url ?? `https://github.com/${owner}/${repo}`,
    },
    rateLimit,
  };
}

export async function fetchRepoBranches(
  owner: string,
  repo: string,
  token?: string
): Promise<ApiResult<string[]>> {
  const res = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?per_page=100`,
    { headers: buildHeaders(token) }
  );
  const rateLimit = extractRateLimit(res.headers);
  if (!res.ok) {
    return { data: [], rateLimit };
  }
  const json = (await res.json()) as Array<{ name: string }>;
  return {
    data: json.map((b) => b.name),
    rateLimit,
  };
}

export async function fetchRecursiveTree(
  owner: string,
  repo: string,
  branch: string,
  token?: string
): Promise<ApiResult<GitHubTreeResponse>> {
  const res = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers: buildHeaders(token) }
  );
  const rateLimit = extractRateLimit(res.headers);
  if (!res.ok) {
    await handleApiError(res, `Fetching tree for branch "${branch}"`);
  }
  const json = (await res.json()) as GitHubTreeResponse;
  return { data: json, rateLimit };
}

function encodePathSegments(path: string): string {
  return path
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

/**
 * Fetches a file as ArrayBuffer.
 * - For public repos (no token): uses raw.githubusercontent.com (0 REST API rate-limit cost).
 * - For private repos or when token is supplied: uses GitHub Contents API with raw accept header.
 */
export async function fetchFileBuffer(
  owner: string,
  repo: string,
  branch: string,
  path: string,
  options?: { token?: string; isPrivate?: boolean }
): Promise<ArrayBuffer> {
  const encodedPath = encodePathSegments(path);

  if (!options?.isPrivate) {
    const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodedPath}`;
    const res = await fetch(rawUrl);
    if (res.ok) {
      return res.arrayBuffer();
    }
    if (!options?.token) {
      throw new Error(`Failed to fetch file "${path}" (${res.status})`);
    }
  }

  // Fallback / private repo via GitHub Contents API (raw media type)
  const apiUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.raw+json',
  };
  if (options?.token?.trim()) {
    headers.Authorization = `Bearer ${options.token.trim()}`;
  }
  const res = await fetch(apiUrl, { headers });
  if (!res.ok) {
    throw new Error(`Failed to fetch file "${path}" (${res.status})`);
  }
  return res.arrayBuffer();
}

export async function fetchFileText(
  owner: string,
  repo: string,
  branch: string,
  path: string,
  options?: { token?: string; isPrivate?: boolean }
): Promise<string> {
  const buf = await fetchFileBuffer(owner, repo, branch, path, options);
  return new TextDecoder('utf-8').decode(buf);
}