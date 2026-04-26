/**
 * Pipeline management — ordered compositions of steps.
 *
 * Pipelines are stored as YAML in .robin/pipelines/<slug>.yml.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';
import { STEPS, validateSteps } from './steps.js';

export function pipelinesDir(projectRoot) {
  return join(robinDir(projectRoot), 'pipelines');
}

/**
 * Create a pipeline YAML file from a step list.
 */
export function createPipeline(name, opts = {}) {
  const dir = pipelinesDir();
  mkdirSync(dir, { recursive: true });

  const slug = opts.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  // Parse step list
  const stepSlugs = opts.steps
    ? opts.steps.split(',').map(s => s.trim())
    : ['research', 'write', 'review', 'publish'];

  // Validate steps
  const { valid, missing } = validateSteps(stepSlugs);
  if (!valid) {
    throw new Error(`Unknown steps: ${missing.join(', ')}. Available: ${Object.keys(STEPS).join(', ')}`);
  }

  const steps = stepSlugs.map(stepSlug => {
    const entry = { step: stepSlug };
    // Allow per-step skill overrides from opts
    if (opts.skillOverrides?.[stepSlug]) {
      entry.skills = opts.skillOverrides[stepSlug];
    }
    // Allow per-step config overrides
    if (opts.configOverrides?.[stepSlug]) {
      entry.config = opts.configOverrides[stepSlug];
    }
    return entry;
  });

  const pipeline = {
    name,
    slug,
    description: opts.description || `Pipeline: ${stepSlugs.join(' -> ')}`,
    steps,
  };

  const filePath = join(dir, `${slug}.yml`);
  writeFileSync(filePath, yaml.dump(pipeline, { lineWidth: 120 }));
  return { slug, filePath, pipeline };
}

/**
 * List all pipelines.
 */
export function listPipelines() {
  const dir = pipelinesDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => yaml.load(readFileSync(join(dir, f), 'utf8')))
    .filter(Boolean)
    .sort((a, b) => (a.slug || '').localeCompare(b.slug || ''));
}

/**
 * Get a pipeline by slug.
 */
export function getPipeline(slug) {
  const dir = pipelinesDir();
  if (!existsSync(dir)) return null;

  const file = readdirSync(dir).find(f => f === `${slug}.yml`);
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

/**
 * Validate a pipeline — check all referenced steps exist.
 */
export function validatePipeline(pipeline) {
  const errors = [];

  if (!pipeline.name) errors.push('Pipeline missing name');
  if (!pipeline.slug) errors.push('Pipeline missing slug');
  if (!pipeline.steps?.length) errors.push('Pipeline has no steps');

  if (pipeline.steps) {
    const stepSlugs = pipeline.steps.map(s => s.step || s);
    const { valid, missing } = validateSteps(stepSlugs);
    if (!valid) {
      errors.push(`Unknown steps: ${missing.join(', ')}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Resolve a pipeline's steps to full step definitions (with overrides applied).
 */
export function resolveSteps(pipeline) {
  return (pipeline.steps || []).map((entry, i) => {
    const stepSlug = entry.step || entry;
    const stepDef = STEPS[stepSlug];
    if (!stepDef) return null;

    return {
      order: i + 1,
      slug: stepSlug,
      ...stepDef,
      // Apply per-step overrides from pipeline
      skills: entry.skills || stepDef.skills,
      config: { ...stepDef.default_config, ...(entry.config || {}) },
    };
  }).filter(Boolean);
}

/**
 * Starter pipeline templates.
 */
export const STARTER_PIPELINES = {
  'blog-content': {
    name: 'Blog Content Pipeline',
    slug: 'blog-content',
    description: 'Research, write, SEO review, and publish blog posts',
    steps: [
      { step: 'research' },
      { step: 'write' },
      { step: 'seo-review' },
      { step: 'publish' },
    ],
  },
  'email-outreach': {
    name: 'Email Outreach Pipeline',
    slug: 'email-outreach',
    description: 'Scrape leads, enrich data, draft messages, check compliance, send',
    steps: [
      { step: 'scrape' },
      { step: 'enrich' },
      { step: 'draft' },
      { step: 'compliance' },
      { step: 'send' },
    ],
  },
  'directory': {
    name: 'Directory Pipeline',
    slug: 'directory',
    description: 'Research firms, build directory pages, QE validate, SEO review, publish',
    steps: [
      { step: 'research' },
      { step: 'build' },
      { step: 'qe' },
      { step: 'seo-review' },
      { step: 'publish' },
    ],
  },
  'social-media': {
    name: 'Social Media Pipeline',
    slug: 'social-media',
    description: 'Research topics, write posts, design assets, review, schedule',
    steps: [
      { step: 'research' },
      { step: 'write' },
      { step: 'design' },
      { step: 'review' },
      { step: 'schedule' },
    ],
  },
  'content-audit': {
    name: 'Content Audit Pipeline',
    slug: 'content-audit',
    description: 'Audit existing content, rewrite stale pages, review, publish',
    steps: [
      { step: 'audit' },
      { step: 'rewrite' },
      { step: 'review' },
      { step: 'publish' },
    ],
  },
};
