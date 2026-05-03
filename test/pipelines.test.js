import { createPipeline, validatePipeline, resolveSteps, STARTER_PIPELINES } from '../lib/pipelines.js';
import { mkdirSync, rmSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

function makeTmpProject() {
  const dir = join(tmpdir(), `robin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(join(dir, '.robin', 'pipelines'), { recursive: true });
  return dir;
}

describe('validatePipeline', () => {
  test('valid pipeline passes', () => {
    const pipeline = {
      name: 'Test Pipeline',
      slug: 'test-pipeline',
      steps: [{ step: 'research' }, { step: 'write' }, { step: 'publish' }],
    };
    const { valid, errors } = validatePipeline(pipeline);
    expect(valid).toBe(true);
    expect(errors).toEqual([]);
  });

  test('missing name fails', () => {
    const { valid, errors } = validatePipeline({ slug: 'x', steps: [{ step: 'research' }] });
    expect(valid).toBe(false);
    expect(errors).toContain('Pipeline missing name');
  });

  test('missing slug fails', () => {
    const { valid, errors } = validatePipeline({ name: 'X', steps: [{ step: 'research' }] });
    expect(valid).toBe(false);
    expect(errors).toContain('Pipeline missing slug');
  });

  test('empty steps fails', () => {
    const { valid, errors } = validatePipeline({ name: 'X', slug: 'x', steps: [] });
    expect(valid).toBe(false);
    expect(errors).toContain('Pipeline has no steps');
  });

  test('unknown step fails', () => {
    const { valid, errors } = validatePipeline({
      name: 'X', slug: 'x',
      steps: [{ step: 'research' }, { step: 'nonexistent-step' }],
    });
    expect(valid).toBe(false);
    expect(errors.some(e => e.includes('nonexistent-step'))).toBe(true);
  });

  test('shell steps pass even if not in registry', () => {
    const { valid } = validatePipeline({
      name: 'X', slug: 'x',
      steps: [{ step: 'deploy', type: 'shell', command: 'echo hi' }],
    });
    expect(valid).toBe(true);
  });
});

describe('resolveSteps', () => {
  test('resolves step definitions with defaults', () => {
    const pipeline = {
      steps: [{ step: 'research' }, { step: 'write' }],
    };
    const resolved = resolveSteps(pipeline);
    expect(resolved).toHaveLength(2);
    expect(resolved[0].slug).toBe('research');
    expect(resolved[0].order).toBe(1);
    expect(resolved[0].agent).toBe('robin-researcher');
    expect(resolved[0].config.max_turns).toBeDefined();
  });

  test('applies per-step config overrides', () => {
    const pipeline = {
      steps: [{ step: 'research', config: { max_turns: 99 } }],
    };
    const resolved = resolveSteps(pipeline);
    expect(resolved[0].config.max_turns).toBe(99);
  });

  test('applies per-step skill overrides', () => {
    const pipeline = {
      steps: [{ step: 'write', skills: ['content-writing', 'seo-audit'] }],
    };
    const resolved = resolveSteps(pipeline);
    expect(resolved[0].skills).toEqual(['content-writing', 'seo-audit']);
  });

  test('carries forward post_hook', () => {
    const pipeline = {
      steps: [{ step: 'publish', post_hook: 'scripts/deploy.sh' }],
    };
    const resolved = resolveSteps(pipeline);
    expect(resolved[0].post_hook).toBe('scripts/deploy.sh');
  });

  test('filters out unknown steps', () => {
    const pipeline = {
      steps: [{ step: 'research' }, { step: 'nonexistent' }],
    };
    const resolved = resolveSteps(pipeline);
    expect(resolved).toHaveLength(1);
  });
});

describe('STARTER_PIPELINES', () => {
  test('has at least 5 starter pipelines', () => {
    expect(Object.keys(STARTER_PIPELINES).length).toBeGreaterThanOrEqual(5);
  });

  test('all starter pipelines are valid', () => {
    for (const [slug, pipeline] of Object.entries(STARTER_PIPELINES)) {
      const { valid, errors } = validatePipeline(pipeline);
      expect({ slug, valid, errors }).toEqual({ slug, valid: true, errors: [] });
    }
  });
});
