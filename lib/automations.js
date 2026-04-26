import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';

const STEP_TYPES = ['research', 'generate', 'review', 'publish', 'scrape', 'enrich', 'draft', 'send', 'notify'];

export function automationsDir(projectRoot) {
  return join(robinDir(projectRoot), 'automations');
}

export function createAutomationFile(name, opts = {}) {
  const dir = automationsDir();
  mkdirSync(dir, { recursive: true });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const steps = opts.steps
    ? opts.steps.split(',').map((s, i) => ({
        name: s.trim(),
        order: i + 1,
        agent: null,
        prompt: null,
        max_turns: 50,
        timeout_secs: 1800,
        on_failure: 'stop',
      }))
    : [
        { name: 'research', order: 1, agent: null, prompt: null, max_turns: 40, timeout_secs: 1800, on_failure: 'stop' },
        { name: 'generate', order: 2, agent: null, prompt: null, max_turns: 60, timeout_secs: 3600, on_failure: 'stop' },
        { name: 'review', order: 3, agent: null, prompt: null, max_turns: 30, timeout_secs: 1200, on_failure: 'retry' },
      ];

  const automation = {
    name,
    slug,
    description: `Multi-step automation: ${name}`,
    campaign: null,
    steps,
    config: {
      total_timeout_secs: 7200,
      max_budget_usd: 20.0,
      effort: 'high',
    },
    state: {
      last_run: null,
      last_status: null,
      current_step: null,
    },
  };

  const filePath = join(dir, `${slug}.yml`);
  writeFileSync(filePath, yaml.dump(automation, { lineWidth: 120 }));
  return { slug, filePath, automation };
}

export function listAllAutomations() {
  const dir = automationsDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => yaml.load(readFileSync(join(dir, f), 'utf8')))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getAutomation(nameOrSlug) {
  const dir = automationsDir();
  if (!existsSync(dir)) return null;

  const slug = nameOrSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = readdirSync(dir).find(f => f === `${slug}.yml`);
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

export { STEP_TYPES };
