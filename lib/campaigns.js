import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join, basename } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';

const CAMPAIGN_TYPES = ['content', 'outreach', 'seo', 'social', 'ads', 'directory'];
const CAMPAIGN_STATUSES = ['draft', 'active', 'paused', 'completed', 'archived'];

export function campaignsDir(projectRoot) {
  return join(robinDir(projectRoot), 'campaigns');
}

export function generateId(prefix = 'CMP') {
  const dir = campaignsDir();
  if (!existsSync(dir)) return `${prefix}-001`;
  const existing = readdirSync(dir).filter(f => f.endsWith('.yml'));
  const maxNum = existing.reduce((max, f) => {
    const match = f.match(new RegExp(`^${prefix}-(\\d+)`));
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function createCampaignFile(name, opts = {}) {
  const dir = campaignsDir();
  mkdirSync(dir, { recursive: true });

  const id = generateId('CMP');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const now = new Date().toISOString();

  const campaign = {
    id,
    name,
    slug,
    type: opts.type || 'content',
    status: 'draft',
    channel: opts.channel || null,
    brand: opts.brand || null,
    created: now,
    updated: now,
    goals: [],
    jobs: [],
    automations: [],
    metrics: {
      pieces_produced: 0,
      leads_generated: 0,
      messages_sent: 0,
      total_cost_usd: 0,
    },
    notes: '',
  };

  const filePath = join(dir, `${id}-${slug}.yml`);
  writeFileSync(filePath, yaml.dump(campaign, { lineWidth: 120 }));
  return { id, filePath, campaign };
}

export function listAllCampaigns(filterStatus) {
  const dir = campaignsDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => {
      const content = yaml.load(readFileSync(join(dir, f), 'utf8'));
      return content;
    })
    .filter(c => !filterStatus || c.status === filterStatus)
    .sort((a, b) => new Date(b.updated) - new Date(a.updated));
}

export function getCampaign(id) {
  const dir = campaignsDir();
  if (!existsSync(dir)) return null;

  const file = readdirSync(dir).find(f => f.startsWith(id));
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

export function updateCampaign(id, updates) {
  const dir = campaignsDir();
  const file = readdirSync(dir).find(f => f.startsWith(id));
  if (!file) throw new Error(`Campaign ${id} not found`);

  const filePath = join(dir, file);
  const campaign = yaml.load(readFileSync(filePath, 'utf8'));
  Object.assign(campaign, updates, { updated: new Date().toISOString() });
  writeFileSync(filePath, yaml.dump(campaign, { lineWidth: 120 }));
  return campaign;
}

export { CAMPAIGN_TYPES, CAMPAIGN_STATUSES };
