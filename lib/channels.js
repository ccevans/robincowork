/**
 * Channel management — defines HOW content gets published or sent.
 *
 * Channels are stored as YAML in .robin/channels/<slug>.yml.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';

export const ADAPTER_TYPES = ['git-pr', 'api-post', 'file-write', 'webhook', 'manual'];

export function channelsDir(projectRoot) {
  return join(robinDir(projectRoot), 'channels');
}

/**
 * Create a channel adapter configuration.
 */
export function createChannel(name, opts = {}) {
  const dir = channelsDir();
  mkdirSync(dir, { recursive: true });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const adapter = opts.adapter || 'manual';

  if (!ADAPTER_TYPES.includes(adapter)) {
    throw new Error(`Unknown adapter: ${adapter}. Available: ${ADAPTER_TYPES.join(', ')}`);
  }

  const channel = {
    name,
    slug,
    adapter,
    description: opts.description || `${name} channel`,
    config: buildAdapterConfig(adapter, opts),
  };

  const filePath = join(dir, `${slug}.yml`);
  writeFileSync(filePath, yaml.dump(channel, { lineWidth: 120 }));
  return { slug, filePath, channel };
}

/**
 * Build default config for each adapter type.
 */
function buildAdapterConfig(adapter, opts) {
  switch (adapter) {
    case 'git-pr':
      return {
        repo: opts.repo || null,
        branch_prefix: opts.branchPrefix || 'content/',
        base_branch: opts.baseBranch || 'main',
        publish_script: opts.publishScript || null,
      };
    case 'api-post':
      return {
        provider: opts.provider || null,
        endpoint: opts.endpoint || null,
        api_key_env: opts.apiKeyEnv || null,
      };
    case 'webhook':
      return {
        url: opts.webhookUrl || null,
        method: 'POST',
        headers: {},
      };
    case 'file-write':
      return {
        output_dir: opts.outputDir || './output',
        format: opts.format || 'html',
      };
    case 'manual':
    default:
      return {
        instructions: opts.instructions || 'Manually publish this content.',
      };
  }
}

/**
 * List all channels.
 */
export function listChannels() {
  const dir = channelsDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => yaml.load(readFileSync(join(dir, f), 'utf8')))
    .filter(Boolean)
    .sort((a, b) => (a.slug || '').localeCompare(b.slug || ''));
}

/**
 * Get a channel by slug.
 */
export function getChannel(slug) {
  const dir = channelsDir();
  if (!existsSync(dir)) return null;

  const file = readdirSync(dir).find(f => f === `${slug}.yml`);
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

/**
 * Starter channel configs.
 */
export const STARTER_CHANNELS = {
  blog: {
    name: 'Blog',
    slug: 'blog',
    adapter: 'git-pr',
    description: 'Publish blog posts via git pull request',
    config: {
      branch_prefix: 'content/',
      base_branch: 'main',
    },
  },
  email: {
    name: 'Email',
    slug: 'email',
    adapter: 'api-post',
    description: 'Send emails via API (SendGrid, Postmark, etc.)',
    config: {
      provider: 'sendgrid',
      api_key_env: 'SENDGRID_API_KEY',
    },
  },
  social: {
    name: 'Social Media',
    slug: 'social',
    adapter: 'api-post',
    description: 'Post to social media platforms',
    config: {
      provider: 'buffer',
      api_key_env: 'BUFFER_API_KEY',
    },
  },
  directory: {
    name: 'Directory',
    slug: 'directory',
    adapter: 'git-pr',
    description: 'Publish directory pages via git pull request',
    config: {
      branch_prefix: 'directory/',
      base_branch: 'main',
    },
  },
};
