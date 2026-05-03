import { findProjectRoot, loadConfig, DEFAULTS, CONFIG_FILE, ROBIN_DIR } from '../lib/config.js';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

function makeTmpDir() {
  const dir = join(tmpdir(), `robin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

afterAll(() => {
  // Cleanup is handled per-test
});

describe('loadConfig', () => {
  test('returns defaults when no config file exists', () => {
    const tmp = makeTmpDir();
    const config = loadConfig(tmp);
    expect(config.project).toBe(DEFAULTS.project);
    expect(config.stack).toBe('generic');
    expect(config.robin_dir).toBe('.robin');
    expect(config.agents.model).toBe('opus');
    rmSync(tmp, { recursive: true, force: true });
  });

  test('merges user config with defaults', () => {
    const tmp = makeTmpDir();
    writeFileSync(join(tmp, CONFIG_FILE), yaml.dump({
      project: 'test-project',
      brands: ['brand-a', 'brand-b'],
      agents: { max_budget_usd: 25.0 },
    }));
    const config = loadConfig(tmp);
    expect(config.project).toBe('test-project');
    expect(config.brands).toEqual(['brand-a', 'brand-b']);
    expect(config.agents.max_budget_usd).toBe(25.0);
    // Defaults still present for unset keys
    expect(config.agents.model).toBe('opus');
    expect(config.scheduling.engine).toBe('launchd');
    rmSync(tmp, { recursive: true, force: true });
  });

  test('handles empty config file gracefully', () => {
    const tmp = makeTmpDir();
    writeFileSync(join(tmp, CONFIG_FILE), '');
    const config = loadConfig(tmp);
    expect(config.project).toBe(DEFAULTS.project);
    rmSync(tmp, { recursive: true, force: true });
  });

  test('deep merges nested objects', () => {
    const tmp = makeTmpDir();
    writeFileSync(join(tmp, CONFIG_FILE), yaml.dump({
      slack: { enabled: true },
    }));
    const config = loadConfig(tmp);
    expect(config.slack.enabled).toBe(true);
    // channels sub-key preserved from defaults
    expect(config.slack.channels).toBeDefined();
    rmSync(tmp, { recursive: true, force: true });
  });
});

describe('findProjectRoot', () => {
  test('finds root with .robinrc.yml', () => {
    const tmp = makeTmpDir();
    const sub = join(tmp, 'a', 'b', 'c');
    mkdirSync(sub, { recursive: true });
    writeFileSync(join(tmp, CONFIG_FILE), 'project: root-test');
    const found = findProjectRoot(sub);
    expect(found).toBe(tmp);
    rmSync(tmp, { recursive: true, force: true });
  });

  test('finds root with .robin directory', () => {
    const tmp = makeTmpDir();
    const sub = join(tmp, 'deep');
    mkdirSync(join(tmp, ROBIN_DIR), { recursive: true });
    mkdirSync(sub, { recursive: true });
    const found = findProjectRoot(sub);
    expect(found).toBe(tmp);
    rmSync(tmp, { recursive: true, force: true });
  });

  test('returns null when no root found', () => {
    const found = findProjectRoot('/tmp/nonexistent-robin-path-12345');
    expect(found).toBeNull();
  });
});
