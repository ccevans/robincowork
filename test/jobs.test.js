import { createJobFile, listAllJobs, getJob, parseSchedule, generatePlist } from '../lib/jobs.js';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

let originalCwd;
let tmpDir;

function setupProject() {
  tmpDir = join(tmpdir(), `robin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(join(tmpDir, '.robin', 'jobs', 'prompts'), { recursive: true });
  mkdirSync(join(tmpDir, '.robin', 'logs'), { recursive: true });
  writeFileSync(join(tmpDir, '.robinrc.yml'), yaml.dump({ project: 'test', robin_dir: '.robin' }));
  originalCwd = process.cwd();
  process.chdir(tmpDir);
}

function teardown() {
  process.chdir(originalCwd);
  rmSync(tmpDir, { recursive: true, force: true });
}

describe('createJobFile', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('creates job config and prompt files', () => {
    const result = createJobFile('Content Pipeline', { schedule: 'daily 3am' });
    expect(result.slug).toBe('content-pipeline');
    expect(existsSync(result.configPath)).toBe(true);
    expect(existsSync(result.promptPath)).toBe(true);
    expect(result.job.schedule).toBe('daily 3am');
    expect(result.job.enabled).toBe(true);
  });

  test('sets default config values', () => {
    const result = createJobFile('Test Job');
    expect(result.job.config.max_turns).toBe(100);
    expect(result.job.config.max_budget_usd).toBe(10.0);
    expect(result.job.config.timeout_secs).toBe(3600);
  });

  test('links to campaign when specified', () => {
    const result = createJobFile('Linked Job', { campaign: 'CMP-001' });
    expect(result.job.campaign).toBe('CMP-001');
  });
});

describe('parseSchedule', () => {
  test('parses "daily 2am"', () => {
    const result = parseSchedule('daily 2am');
    expect(result.hours).toEqual([2]);
    expect(result.minutes).toEqual([0]);
  });

  test('parses "daily 2pm"', () => {
    const result = parseSchedule('daily 2pm');
    expect(result.hours).toEqual([14]);
  });

  test('parses "daily 14" (24-hour format)', () => {
    const result = parseSchedule('daily 14');
    expect(result.hours).toEqual([14]);
  });

  test('parses "4x/day"', () => {
    const result = parseSchedule('4x/day');
    expect(result.hours).toHaveLength(4);
  });

  test('parses "2x/day"', () => {
    const result = parseSchedule('2x/day');
    expect(result.hours).toHaveLength(2);
  });

  test('parses "weekly sunday 3am"', () => {
    const result = parseSchedule('weekly sunday 3am');
    expect(result.hours).toEqual([3]);
    expect(result.weekdays).toEqual([0]);
  });

  test('defaults to daily 2am for unrecognized format', () => {
    const result = parseSchedule('something weird');
    expect(result.hours).toEqual([2]);
  });
});

describe('generatePlist', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('generates valid plist XML', () => {
    const job = { slug: 'test-job', schedule: 'daily 2am', config: { timeout_secs: 3600 } };
    const config = { scheduling: { node_path: '/usr/local/bin/node' } };
    const plist = generatePlist(job, config);
    expect(plist).toContain('com.robin.test-job');
    expect(plist).toContain('<integer>2</integer>');
    expect(plist).toContain('/usr/local/bin/node');
    expect(plist).toContain('caffeinate');
  });

  test('includes timeout with buffer', () => {
    const job = { slug: 'test', schedule: 'daily 2am', config: { timeout_secs: 1800 } };
    const config = { scheduling: {} };
    const plist = generatePlist(job, config);
    // timeout_secs + 300 buffer
    expect(plist).toContain('<integer>2100</integer>');
  });
});

describe('listAllJobs', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('returns empty array when no jobs', () => {
    expect(listAllJobs()).toEqual([]);
  });

  test('lists created jobs', () => {
    createJobFile('Job A');
    createJobFile('Job B');
    const jobs = listAllJobs();
    expect(jobs).toHaveLength(2);
  });
});

describe('getJob', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('retrieves job by slug', () => {
    createJobFile('My Job');
    const job = getJob('my-job');
    expect(job.name).toBe('My Job');
  });

  test('returns null for nonexistent job', () => {
    expect(getJob('nope')).toBeNull();
  });
});
