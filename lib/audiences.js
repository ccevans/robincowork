/**
 * Audience management — shared audience definitions for outreach pipelines.
 *
 * Audiences are stored as YAML in .robin/audiences/<slug>.yml.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';

export function audiencesDir(projectRoot) {
  return join(robinDir(projectRoot), 'audiences');
}

/**
 * Create an audience definition.
 */
export function createAudience(name, opts = {}) {
  const dir = audiencesDir();
  mkdirSync(dir, { recursive: true });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const now = new Date().toISOString();

  const audience = {
    name,
    slug,
    description: opts.description || `Audience: ${name}`,
    source: opts.source || 'manual',
    filters: {
      market: opts.market || null,
      role: opts.role || null,
      tags: opts.tags ? opts.tags.split(',').map(t => t.trim()) : [],
    },
    count: 0,
    created: now,
    updated: now,
  };

  const filePath = join(dir, `${slug}.yml`);
  writeFileSync(filePath, yaml.dump(audience, { lineWidth: 120 }));
  return { slug, filePath, audience };
}

/**
 * List all audiences.
 */
export function listAudiences() {
  const dir = audiencesDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => yaml.load(readFileSync(join(dir, f), 'utf8')))
    .filter(Boolean)
    .sort((a, b) => (a.slug || '').localeCompare(b.slug || ''));
}

/**
 * Get an audience by slug.
 */
export function getAudience(slug) {
  const dir = audiencesDir();
  if (!existsSync(dir)) return null;

  const file = readdirSync(dir).find(f => f === `${slug}.yml`);
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}
