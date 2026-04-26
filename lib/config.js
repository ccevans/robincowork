import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';

const CONFIG_FILE = '.robinrc.yml';
const ROBIN_DIR = '.robin';

const DEFAULTS = {
  project: 'my-project',
  stack: 'generic',
  robin_dir: ROBIN_DIR,
  brands: [],
  channels: ['blog', 'email', 'social'],
  slack: { enabled: false, bot_token: null, channels: {} },
  scheduling: {
    engine: 'launchd',
    node_path: '/usr/local/opt/node@22/bin/node',
    off_hours: { start: 17, end: 9 },
  },
  agents: {
    model: 'opus',
    effort: 'high',
    max_budget_usd: 10.0,
    max_turns: 100,
    timeout_secs: 3600,
  },
  api: {
    base_url: null,
    email: null,
    password: null,
  },
};

export function findProjectRoot(startDir = process.cwd()) {
  let dir = startDir;
  while (dir !== '/') {
    if (existsSync(join(dir, CONFIG_FILE)) || existsSync(join(dir, ROBIN_DIR))) {
      return dir;
    }
    dir = join(dir, '..');
  }
  return null;
}

export function loadConfig(projectRoot) {
  const configPath = join(projectRoot || process.cwd(), CONFIG_FILE);
  if (!existsSync(configPath)) {
    return { ...DEFAULTS };
  }

  const raw = yaml.load(readFileSync(configPath, 'utf8')) || {};
  return deepMerge(DEFAULTS, raw);
}

export function robinDir(projectRoot) {
  const config = loadConfig(projectRoot);
  return join(projectRoot || process.cwd(), config.robin_dir);
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export { CONFIG_FILE, ROBIN_DIR, DEFAULTS };
