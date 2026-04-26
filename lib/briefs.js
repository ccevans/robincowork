/**
 * Brief management — units of work that flow through pipelines.
 *
 * Briefs are stored as YAML in .robin/briefs/BRF-NNN--slug/brief.yml.
 * Each brief directory can hold artifacts: research.md, draft.md, review.md, etc.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { robinDir } from './config.js';
import { getPipeline, resolveSteps } from './pipelines.js';
import { STEPS } from './steps.js';

export function briefsDir(projectRoot) {
  return join(robinDir(projectRoot), 'briefs');
}

/**
 * Generate the next brief ID (BRF-001, BRF-002, etc.)
 */
function nextBriefId() {
  const dir = briefsDir();
  if (!existsSync(dir)) return 'BRF-001';

  const existing = readdirSync(dir).filter(f => f.startsWith('BRF-'));
  const maxNum = existing.reduce((max, f) => {
    const match = f.match(/^BRF-(\d+)/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);

  return `BRF-${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Create a new brief linked to a pipeline.
 */
export function createBrief(title, opts = {}) {
  const dir = briefsDir();
  mkdirSync(dir, { recursive: true });

  const id = nextBriefId();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const dirName = `${id}--${slug}`;
  const briefDir = join(dir, dirName);
  mkdirSync(briefDir, { recursive: true });

  // Resolve first step from pipeline
  const pipelineSlug = opts.pipeline || null;
  let firstStep = null;
  if (pipelineSlug) {
    const pipeline = getPipeline(pipelineSlug);
    if (pipeline?.steps?.length) {
      firstStep = pipeline.steps[0].step || pipeline.steps[0];
    }
  }

  const now = new Date().toISOString();

  const brief = {
    id,
    title,
    slug,
    pipeline: pipelineSlug,
    campaign: opts.campaign || null,
    stage: firstStep || null,
    status: 'open',
    brand: opts.brand || null,
    channel: opts.channel || null,
    priority: opts.priority || 'normal',
    created: now,
    updated: now,
    context: {
      keywords: opts.keywords ? opts.keywords.split(',').map(k => k.trim()) : [],
      target_audience: opts.audience || null,
      notes: opts.notes || null,
    },
    history: [],
  };

  const filePath = join(briefDir, 'brief.yml');
  writeFileSync(filePath, yaml.dump(brief, { lineWidth: 120 }));
  return { id, slug, dirName, filePath, brief };
}

/**
 * List all briefs with optional filtering.
 */
export function listBriefs(filters = {}) {
  const dir = briefsDir();
  if (!existsSync(dir)) return [];

  const entries = readdirSync(dir).filter(f => f.startsWith('BRF-'));
  const briefs = [];

  for (const entry of entries) {
    const briefPath = join(dir, entry, 'brief.yml');
    if (!existsSync(briefPath)) continue;

    try {
      const brief = yaml.load(readFileSync(briefPath, 'utf8'));
      if (!brief) continue;

      // Apply filters
      if (filters.stage && brief.stage !== filters.stage) continue;
      if (filters.campaign && brief.campaign !== filters.campaign) continue;
      if (filters.pipeline && brief.pipeline !== filters.pipeline) continue;
      if (filters.priority && brief.priority !== filters.priority) continue;
      if (filters.status && brief.status !== filters.status) continue;
      if (filters.brand && brief.brand !== filters.brand) continue;

      briefs.push(brief);
    } catch {
      // Skip corrupt files
    }
  }

  return briefs.sort((a, b) => new Date(b.updated) - new Date(a.updated));
}

/**
 * Get a brief by ID (e.g., BRF-001).
 */
export function getBrief(id) {
  const dir = briefsDir();
  if (!existsSync(dir)) return null;

  const entry = readdirSync(dir).find(f => f.startsWith(id));
  if (!entry) return null;

  const briefPath = join(dir, entry, 'brief.yml');
  if (!existsSync(briefPath)) return null;

  return yaml.load(readFileSync(briefPath, 'utf8'));
}

/**
 * Get the brief directory path for a given ID.
 */
export function briefDirPath(id) {
  const dir = briefsDir();
  if (!existsSync(dir)) return null;

  const entry = readdirSync(dir).find(f => f.startsWith(id));
  if (!entry) return null;

  return join(dir, entry);
}

/**
 * Update a brief (writes to disk).
 */
function saveBrief(id, brief) {
  const dir = briefsDir();
  const entry = readdirSync(dir).find(f => f.startsWith(id));
  if (!entry) throw new Error(`Brief ${id} not found`);

  brief.updated = new Date().toISOString();
  const filePath = join(dir, entry, 'brief.yml');
  writeFileSync(filePath, yaml.dump(brief, { lineWidth: 120 }));
  return brief;
}

/**
 * Advance a brief to the next step in its pipeline.
 * Returns { advanced: true, from, to } or { advanced: false, reason }.
 */
export function advanceBrief(id) {
  const brief = getBrief(id);
  if (!brief) return { advanced: false, reason: `Brief ${id} not found` };
  if (!brief.pipeline) return { advanced: false, reason: 'Brief has no pipeline assigned' };

  const pipeline = getPipeline(brief.pipeline);
  if (!pipeline) return { advanced: false, reason: `Pipeline ${brief.pipeline} not found` };

  const stepSlugs = pipeline.steps.map(s => s.step || s);
  const currentIdx = stepSlugs.indexOf(brief.stage);

  if (currentIdx === -1) {
    return { advanced: false, reason: `Current stage "${brief.stage}" not found in pipeline` };
  }

  if (currentIdx >= stepSlugs.length - 1) {
    // Mark complete
    const from = brief.stage;
    brief.stage = null;
    brief.status = 'done';
    brief.history.push({
      action: 'completed',
      from,
      at: new Date().toISOString(),
    });
    saveBrief(id, brief);
    return { advanced: true, from, to: null, completed: true };
  }

  const from = brief.stage;
  const to = stepSlugs[currentIdx + 1];

  brief.stage = to;
  brief.history.push({
    action: 'advanced',
    from,
    to,
    at: new Date().toISOString(),
  });
  saveBrief(id, brief);

  return { advanced: true, from, to };
}

/**
 * Reject a brief — send it back to the previous creation step.
 */
export function rejectBrief(id, reason) {
  const brief = getBrief(id);
  if (!brief) return { rejected: false, reason: `Brief ${id} not found` };
  if (!brief.pipeline) return { rejected: false, reason: 'Brief has no pipeline assigned' };

  const pipeline = getPipeline(brief.pipeline);
  if (!pipeline) return { rejected: false, reason: `Pipeline ${brief.pipeline} not found` };

  const stepSlugs = pipeline.steps.map(s => s.step || s);
  const currentIdx = stepSlugs.indexOf(brief.stage);

  // Find the most recent creation step before the current one
  let targetIdx = -1;
  for (let i = currentIdx - 1; i >= 0; i--) {
    const step = STEPS[stepSlugs[i]];
    if (step && step.category === 'create') {
      targetIdx = i;
      break;
    }
  }

  // If no creation step found, go to step 0
  if (targetIdx === -1) targetIdx = 0;

  const from = brief.stage;
  const to = stepSlugs[targetIdx];

  brief.stage = to;
  brief.history.push({
    action: 'rejected',
    from,
    to,
    reason: reason || 'Rejected during review',
    at: new Date().toISOString(),
  });
  saveBrief(id, brief);

  return { rejected: true, from, to, reason };
}

/**
 * Move a brief to a specific step (manual override).
 */
export function moveBrief(id, targetStep) {
  const brief = getBrief(id);
  if (!brief) throw new Error(`Brief ${id} not found`);

  const from = brief.stage;
  brief.stage = targetStep;
  brief.status = 'open';
  brief.history.push({
    action: 'moved',
    from,
    to: targetStep,
    at: new Date().toISOString(),
  });
  saveBrief(id, brief);

  return { from, to: targetStep };
}

/**
 * Save an artifact for a brief (e.g., research.md, draft.md).
 */
export function saveArtifact(id, filename, content) {
  const dir = briefDirPath(id);
  if (!dir) throw new Error(`Brief ${id} not found`);

  const filePath = join(dir, filename);
  writeFileSync(filePath, content);
  return filePath;
}

/**
 * Read an artifact for a brief.
 */
export function readArtifact(id, filename) {
  const dir = briefDirPath(id);
  if (!dir) return null;

  const filePath = join(dir, filename);
  if (!existsSync(filePath)) return null;

  return readFileSync(filePath, 'utf8');
}

export const BRIEF_STATUSES = ['open', 'in-progress', 'blocked', 'done', 'archived'];
export const BRIEF_PRIORITIES = ['low', 'normal', 'high', 'urgent'];
