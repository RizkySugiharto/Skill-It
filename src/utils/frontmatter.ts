import { load as loadYaml } from 'js-yaml';
import type { SkillFrontmatter } from '../types/skill';

export interface ParsedMarkdown {
  frontmatter: SkillFrontmatter;
  body: string;
}

/**
 * Extracts YAML frontmatter delimited by --- at the top of a SKILL.md file.
 */
export function parseSkillFrontmatter(raw: string): ParsedMarkdown {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return {
      frontmatter: {},
      body: normalized,
    };
  }

  const [, yamlBlock, body] = match;
  try {
    const parsed = loadYaml(yamlBlock);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        frontmatter: parsed as SkillFrontmatter,
        body: body.trimStart(),
      };
    }
  } catch {
    // Fallback if YAML has minor syntax issues
  }

  return {
    frontmatter: {},
    body: body.trimStart(),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}