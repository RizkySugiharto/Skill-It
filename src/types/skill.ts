export interface GitHubTreeItem {
  path: string;
  mode: string;
  type: 'blob' | 'tree' | 'commit';
  sha: string;
  size?: number;
  url?: string;
}

export interface GitHubTreeResponse {
  sha: string;
  url: string;
  tree: GitHubTreeItem[];
  truncated: boolean;
}

export interface GitHubRateLimit {
  limit: number;
  remaining: number;
  reset: number; // unix timestamp in seconds
}

export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  branch?: string;
  initialSubpath?: string;
}

export interface SkillFile {
  /** Full path in the repository, e.g. "skills/my-skill/scripts/run.py" */
  repoPath: string;
  /** Path relative to the skill directory, e.g. "scripts/run.py" or "SKILL.md" */
  relativePath: string;
  sha: string;
  size: number;
}

export interface SkillFrontmatter {
  name?: string;
  description?: string;
  [key: string]: unknown;
}

export interface DiscoveredSkill {
  /** Unique ID (same as dirPath, or "." for root) */
  id: string;
  /** Directory path in the repo, e.g. ".claude/skills/pdf-editor" or "" for root */
  dirPath: string;
  /** Folder name at the leaf, e.g. "pdf-editor" (or repo name if at root) */
  folderName: string;
  /** Parent directory path, e.g. ".claude/skills" or "(root)" */
  parentDir: string;
  /** Full path to SKILL.md in repo */
  skillMdPath: string;
  /** All files belonging to this skill folder */
  files: SkillFile[];
  /** Sum of byte sizes of all files in this skill folder */
  totalSize: number;
  /** Parsed metadata from SKILL.md (loaded lazily) */
  name: string;
  description?: string;
  frontmatter?: SkillFrontmatter;
  rawSkillMd?: string;
  markdownBody?: string;
  metadataLoaded: boolean;
}

export interface ZipProgress {
  phase: 'fetching' | 'zipping' | 'done';
  completedFiles: number;
  totalFiles: number;
  currentFile?: string;
}

export interface ZipBuildResult {
  blob: Blob;
  filename: string;
  folderMappings: Array<{
    skillId: string;
    originalFolder: string;
    zipFolder: string;
    renamed: boolean;
  }>;
  totalFiles: number;
}