import { jest } from '@jest/globals';
import { init } from '../commands/init.js';
import { mkdirSync, rmSync, existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

let originalCwd;
let tmpDir;

function setupTmpDir() {
  tmpDir = join(tmpdir(), `robin-init-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(tmpDir, { recursive: true });
  originalCwd = process.cwd();
  process.chdir(tmpDir);
}

function teardown() {
  process.chdir(originalCwd);
  rmSync(tmpDir, { recursive: true, force: true });
}

describe('init command', () => {
  beforeEach(setupTmpDir);
  afterEach(teardown);

  test('creates .robinrc.yml', async () => {
    await init({});
    expect(existsSync(join(tmpDir, '.robinrc.yml'))).toBe(true);
    const config = yaml.load(readFileSync(join(tmpDir, '.robinrc.yml'), 'utf8'));
    expect(config.project).toBeTruthy();
    expect(config.stack).toBe('generic');
  });

  test('creates directory structure', async () => {
    await init({});
    const dirs = [
      '.robin/pipelines',
      '.robin/briefs',
      '.robin/channels',
      '.robin/campaigns',
      '.robin/jobs',
      '.robin/agents',
      '.robin/skills',
      '.robin/templates',
      '.robin/state',
      '.robin/logs',
      '.claude/skills',
    ];
    for (const dir of dirs) {
      expect(existsSync(join(tmpDir, dir))).toBe(true);
    }
  });

  test('creates agent definitions', async () => {
    await init({});
    const agentsDir = join(tmpDir, '.robin', 'agents');
    const agents = readdirSync(agentsDir);
    expect(agents.length).toBeGreaterThan(0);
    // Should have rendered .md files from .md.ejs templates
    const mdAgents = agents.filter(f => f.endsWith('.md'));
    expect(mdAgents.length).toBeGreaterThan(0);
  });

  test('creates skill directories with SKILL.md', async () => {
    await init({});
    const skillsDir = join(tmpDir, '.robin', 'skills');
    const skills = readdirSync(skillsDir);
    expect(skills.length).toBeGreaterThan(0);
    // Each skill should have a SKILL.md
    for (const skill of skills) {
      const skillPath = join(skillsDir, skill, 'SKILL.md');
      expect(existsSync(skillPath)).toBe(true);
    }
  });

  test('creates starter pipelines', async () => {
    await init({});
    const pipelinesDir = join(tmpDir, '.robin', 'pipelines');
    const pipelines = readdirSync(pipelinesDir).filter(f => f.endsWith('.yml'));
    expect(pipelines.length).toBeGreaterThanOrEqual(5);
  });

  test('creates CLAUDE.md', async () => {
    await init({});
    expect(existsSync(join(tmpDir, '.claude', 'CLAUDE.md'))).toBe(true);
  });

  test('does not re-initialize if already initialized', async () => {
    await init({});
    // Spy on console.log
    const spy = jest.spyOn(console, 'log').mockImplementation();
    await init({});
    expect(spy).toHaveBeenCalledWith('Robin Cowork is already initialized in this directory.');
    spy.mockRestore();
  });

  test('initializes with a specific stack', async () => {
    await init({ stack: 'real-estate' });
    const config = yaml.load(readFileSync(join(tmpDir, '.robinrc.yml'), 'utf8'));
    expect(config.stack).toBe('real-estate');
    expect(config.brands).toContain('robinflow');
  });

  test('renders EJS templates with project context', async () => {
    await init({});
    const agentsDir = join(tmpDir, '.robin', 'agents');
    const agents = readdirSync(agentsDir).filter(f => f.endsWith('.md'));
    if (agents.length > 0) {
      const content = readFileSync(join(agentsDir, agents[0]), 'utf8');
      // Should not contain raw EJS tags
      expect(content).not.toContain('<%=');
      expect(content).not.toContain('%>');
    }
  });
});
