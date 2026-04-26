import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';

const OUTREACH_TYPES = ['cold-email', 'warm-intro', 'partnership', 'social-dm', 'follow-up'];

export function outreachDir(projectRoot) {
  return join(robinDir(projectRoot), 'outreach');
}

export function createOutreachFile(name, opts = {}) {
  const dir = outreachDir();
  mkdirSync(dir, { recursive: true });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const sequence = {
    name,
    slug,
    type: opts.type || 'cold-email',
    description: `Outreach sequence: ${name}`,
    campaign: null,
    template: opts.template || null,
    config: {
      max_per_run: 50,
      delay_between_ms: 2000,
      max_retries: 2,
      personalize: true,
    },
    steps: [
      {
        name: 'initial',
        order: 1,
        delay_days: 0,
        template: null,
        subject: null,
      },
      {
        name: 'follow-up-1',
        order: 2,
        delay_days: 3,
        template: null,
        subject: null,
        condition: 'no_reply',
      },
      {
        name: 'follow-up-2',
        order: 3,
        delay_days: 7,
        template: null,
        subject: null,
        condition: 'no_reply',
      },
    ],
    lists: {
      source: null,
      exclude: [],
    },
    metrics: {
      total_sent: 0,
      total_opened: 0,
      total_replied: 0,
      total_bounced: 0,
    },
    state: {
      last_run: null,
      last_status: null,
      last_processed_row: 0,
    },
  };

  const filePath = join(dir, `${slug}.yml`);
  writeFileSync(filePath, yaml.dump(sequence, { lineWidth: 120 }));
  return { slug, filePath, sequence };
}

export function listAllOutreach() {
  const dir = outreachDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => yaml.load(readFileSync(join(dir, f), 'utf8')))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getOutreach(nameOrSlug) {
  const dir = outreachDir();
  if (!existsSync(dir)) return null;

  const slug = nameOrSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = readdirSync(dir).find(f => f === `${slug}.yml`);
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

export { OUTREACH_TYPES };
