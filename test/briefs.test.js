import { createBrief, listBriefs, getBrief, advanceBrief, rejectBrief, moveBrief, BRIEF_STATUSES, BRIEF_PRIORITIES } from '../lib/briefs.js';
import { createPipeline, STARTER_PIPELINES } from '../lib/pipelines.js';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

let originalCwd;
let tmpDir;

function setupProject() {
  tmpDir = join(tmpdir(), `robin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(join(tmpDir, '.robin', 'pipelines'), { recursive: true });
  mkdirSync(join(tmpDir, '.robin', 'briefs'), { recursive: true });
  writeFileSync(join(tmpDir, '.robinrc.yml'), yaml.dump({ project: 'test', robin_dir: '.robin' }));

  // Write a test pipeline
  writeFileSync(
    join(tmpDir, '.robin', 'pipelines', 'blog-content.yml'),
    yaml.dump(STARTER_PIPELINES['blog-content'])
  );

  originalCwd = process.cwd();
  process.chdir(tmpDir);
}

function teardown() {
  process.chdir(originalCwd);
  rmSync(tmpDir, { recursive: true, force: true });
}

describe('createBrief', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('creates a brief with correct ID format', () => {
    const result = createBrief('My First Brief', { pipeline: 'blog-content' });
    expect(result.id).toBe('BRF-001');
    expect(result.brief.title).toBe('My First Brief');
    expect(result.brief.pipeline).toBe('blog-content');
    expect(result.brief.stage).toBe('research');
    expect(result.brief.status).toBe('open');
  });

  test('increments IDs sequentially', () => {
    createBrief('Brief 1');
    const second = createBrief('Brief 2');
    expect(second.id).toBe('BRF-002');
  });

  test('creates brief without pipeline', () => {
    const result = createBrief('No Pipeline Brief');
    expect(result.brief.pipeline).toBeNull();
    expect(result.brief.stage).toBeNull();
  });

  test('parses keywords from comma-separated string', () => {
    const result = createBrief('Keyword Brief', { keywords: 'seo, marketing, content' });
    expect(result.brief.context.keywords).toEqual(['seo', 'marketing', 'content']);
  });

  test('sets priority and brand', () => {
    const result = createBrief('Urgent Brief', { priority: 'urgent', brand: 'robinflow' });
    expect(result.brief.priority).toBe('urgent');
    expect(result.brief.brand).toBe('robinflow');
  });
});

describe('advanceBrief', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('advances to next step', () => {
    createBrief('Test', { pipeline: 'blog-content' });
    const result = advanceBrief('BRF-001');
    expect(result.advanced).toBe(true);
    expect(result.from).toBe('research');
    expect(result.to).toBe('write');
  });

  test('completes brief on last step', () => {
    createBrief('Test', { pipeline: 'blog-content' });
    advanceBrief('BRF-001'); // research -> write
    advanceBrief('BRF-001'); // write -> seo-review
    advanceBrief('BRF-001'); // seo-review -> publish
    const result = advanceBrief('BRF-001'); // publish -> done
    expect(result.advanced).toBe(true);
    expect(result.completed).toBe(true);
    expect(result.to).toBeNull();
  });

  test('fails for nonexistent brief', () => {
    const result = advanceBrief('BRF-999');
    expect(result.advanced).toBe(false);
    expect(result.reason).toContain('not found');
  });
});

describe('rejectBrief', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('rejects back to creation step', () => {
    createBrief('Test', { pipeline: 'blog-content' });
    advanceBrief('BRF-001'); // research -> write
    advanceBrief('BRF-001'); // write -> seo-review
    const result = rejectBrief('BRF-001', 'Needs rewrite');
    expect(result.rejected).toBe(true);
    expect(result.from).toBe('seo-review');
    expect(result.to).toBe('write'); // back to the creation step
  });

  test('rejects to step 0 if no creation step exists before current', () => {
    createBrief('Test', { pipeline: 'blog-content' });
    // At step 0 (research), reject should stay at step 0
    const result = rejectBrief('BRF-001', 'Bad research');
    expect(result.rejected).toBe(true);
    expect(result.to).toBe('research');
  });
});

describe('listBriefs', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('returns empty array when no briefs exist', () => {
    const result = listBriefs();
    expect(result).toEqual([]);
  });

  test('lists all briefs', () => {
    createBrief('Brief 1');
    createBrief('Brief 2');
    const result = listBriefs();
    expect(result).toHaveLength(2);
  });

  test('filters by priority', () => {
    createBrief('Normal', { priority: 'normal' });
    createBrief('Urgent', { priority: 'urgent' });
    const result = listBriefs({ priority: 'urgent' });
    expect(result).toHaveLength(1);
    expect(result[0].priority).toBe('urgent');
  });
});

describe('constants', () => {
  test('BRIEF_STATUSES includes expected values', () => {
    expect(BRIEF_STATUSES).toContain('open');
    expect(BRIEF_STATUSES).toContain('done');
    expect(BRIEF_STATUSES).toContain('in-progress');
  });

  test('BRIEF_PRIORITIES includes expected values', () => {
    expect(BRIEF_PRIORITIES).toContain('low');
    expect(BRIEF_PRIORITIES).toContain('urgent');
  });
});
