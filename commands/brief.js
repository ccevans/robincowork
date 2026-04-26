import { createBrief, listBriefs, getBrief, advanceBrief, moveBrief, briefDirPath } from '../lib/briefs.js';
import { getPipeline, resolveSteps } from '../lib/pipelines.js';
import { STEPS } from '../lib/steps.js';
import { findProjectRoot } from '../lib/config.js';
import { existsSync } from 'fs';
import { join } from 'path';

export async function createBriefCmd(title, opts) {
  try {
    const { id, filePath, brief } = createBrief(title, opts);
    console.log(`\n  Created brief: ${id}`);
    console.log(`  Title:    ${brief.title}`);
    console.log(`  Pipeline: ${brief.pipeline || '(none)'}`);
    console.log(`  Stage:    ${brief.stage || '(none)'}`);
    console.log(`  Priority: ${brief.priority}`);
    console.log(`  File:     ${filePath}\n`);
  } catch (err) {
    console.error(`\n  Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

export async function listBriefsCmd(opts) {
  const filters = {};
  if (opts.stage) filters.stage = opts.stage;
  if (opts.campaign) filters.campaign = opts.campaign;
  if (opts.pipeline) filters.pipeline = opts.pipeline;
  if (opts.priority) filters.priority = opts.priority;
  if (opts.status) filters.status = opts.status;

  const briefs = listBriefs(filters);

  if (briefs.length === 0) {
    console.log('\n  No briefs found. Create one with: robin brief create "My Task" --pipeline blog-content\n');
    return;
  }

  // Group by stage for board view
  if (opts.board) {
    printBoardView(briefs);
    return;
  }

  console.log(`\n  Briefs (${briefs.length}):\n`);
  console.log('  ID        Title                          Pipeline         Stage           Priority  Status');
  console.log('  ' + '-'.repeat(95));

  for (const b of briefs) {
    const stageDisplay = b.stage || (b.status === 'done' ? 'DONE' : '-');
    console.log(
      `  ${(b.id || '').padEnd(10)}${(b.title || '').substring(0, 30).padEnd(31)}${(b.pipeline || '-').padEnd(17)}${stageDisplay.padEnd(16)}${(b.priority || '-').padEnd(10)}${b.status || '-'}`
    );
  }
  console.log();
}

function printBoardView(briefs) {
  // Collect all unique stages
  const stageMap = new Map();
  const doneBriefs = [];

  for (const b of briefs) {
    if (b.status === 'done' || !b.stage) {
      doneBriefs.push(b);
    } else {
      if (!stageMap.has(b.stage)) stageMap.set(b.stage, []);
      stageMap.get(b.stage).push(b);
    }
  }

  console.log('\n  Brief Board\n');

  for (const [stage, items] of stageMap) {
    const stepDef = STEPS[stage];
    const label = stepDef ? stepDef.name : stage;
    console.log(`  [ ${label} ] (${items.length})`);
    for (const b of items) {
      const pri = b.priority === 'urgent' ? '!!' : b.priority === 'high' ? '! ' : '  ';
      console.log(`    ${pri}${b.id}  ${b.title}`);
    }
    console.log();
  }

  if (doneBriefs.length > 0) {
    console.log(`  [ Done ] (${doneBriefs.length})`);
    for (const b of doneBriefs.slice(0, 5)) {
      console.log(`      ${b.id}  ${b.title}`);
    }
    if (doneBriefs.length > 5) {
      console.log(`      ... and ${doneBriefs.length - 5} more`);
    }
    console.log();
  }
}

export async function viewBriefCmd(id) {
  const brief = getBrief(id);
  if (!brief) {
    console.log(`\n  Brief "${id}" not found.\n`);
    return;
  }

  console.log(`\n  ${brief.id}: ${brief.title}`);
  console.log(`  ${'='.repeat(50)}`);
  console.log(`  Pipeline: ${brief.pipeline || '(none)'}`);
  console.log(`  Stage:    ${brief.stage || (brief.status === 'done' ? 'COMPLETED' : '(none)')}`);
  console.log(`  Status:   ${brief.status}`);
  console.log(`  Priority: ${brief.priority}`);
  console.log(`  Campaign: ${brief.campaign || '-'}`);
  console.log(`  Brand:    ${brief.brand || '-'}`);
  console.log(`  Channel:  ${brief.channel || '-'}`);
  console.log(`  Created:  ${brief.created}`);
  console.log(`  Updated:  ${brief.updated}`);

  // Show pipeline progress
  if (brief.pipeline) {
    const pipeline = getPipeline(brief.pipeline);
    if (pipeline) {
      const stepSlugs = pipeline.steps.map(s => s.step || s);
      const currentIdx = stepSlugs.indexOf(brief.stage);
      const progress = stepSlugs.map((s, i) => {
        if (brief.status === 'done') return `[x] ${s}`;
        if (i < currentIdx) return `[x] ${s}`;
        if (i === currentIdx) return `[>] ${s}`;
        return `[ ] ${s}`;
      });
      console.log(`\n  Progress:`);
      progress.forEach(p => console.log(`    ${p}`));
    }
  }

  // Show context
  if (brief.context) {
    const ctx = brief.context;
    console.log(`\n  Context:`);
    if (ctx.keywords?.length) console.log(`    Keywords: ${ctx.keywords.join(', ')}`);
    if (ctx.target_audience) console.log(`    Audience: ${ctx.target_audience}`);
    if (ctx.notes) console.log(`    Notes: ${ctx.notes}`);
  }

  // Show history
  if (brief.history?.length) {
    console.log(`\n  History:`);
    for (const h of brief.history.slice(-10)) {
      const detail = h.to ? ` (${h.from || '?'} -> ${h.to})` : '';
      console.log(`    ${h.at}  ${h.action}${detail}${h.reason ? ` — ${h.reason}` : ''}`);
    }
  }

  // Show artifacts
  const dir = briefDirPath(brief.id);
  if (dir) {
    const { readdirSync } = await import('fs');
    const files = readdirSync(dir).filter(f => f !== 'brief.yml');
    if (files.length > 0) {
      console.log(`\n  Artifacts:`);
      for (const f of files) {
        console.log(`    ${f}`);
      }
    }
  }

  console.log();
}

export async function runBriefCmd(id, opts) {
  const brief = getBrief(id);
  if (!brief) {
    console.log(`\n  Brief "${id}" not found.\n`);
    return;
  }

  if (!brief.pipeline) {
    console.log(`\n  Brief ${id} has no pipeline assigned. Use: robin brief create "Title" --pipeline <name>\n`);
    return;
  }

  if (brief.status === 'done') {
    console.log(`\n  Brief ${id} is already completed.\n`);
    return;
  }

  const root = findProjectRoot();
  const runnerPath = join(root, '.robin', 'runner.mjs');

  if (!existsSync(runnerPath)) {
    console.log('  Runner not found at .robin/runner.mjs — run `robin init` first.\n');
    return;
  }

  const args = [runnerPath, '--brief', id];
  if (opts.dryRun) args.push('--dry-run');
  if (opts.pipeline) args.push('--pipeline', opts.pipeline);

  console.log(`\n  ${opts.dryRun ? '[DRY RUN] ' : ''}Running brief: ${id} (stage: ${brief.stage})\n`);

  try {
    const { spawnSync } = await import('child_process');
    const result = spawnSync('node', args, {
      cwd: root,
      stdio: 'inherit',
      timeout: 7200 * 1000,
    });

    if (result.status !== 0 && !opts.dryRun) {
      console.error(`\n  Brief runner exited with code ${result.status}\n`);
    }
  } catch (err) {
    console.error(`  Brief execution failed: ${err.message}\n`);
  }
}

export async function moveBriefCmd(id, step) {
  try {
    const result = moveBrief(id, step);
    console.log(`\n  Moved brief ${id}: ${result.from || '(none)'} -> ${result.to}`);
    console.log();
  } catch (err) {
    console.error(`\n  Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

export async function advanceBriefCmd(id) {
  const result = advanceBrief(id);
  if (result.advanced) {
    if (result.completed) {
      console.log(`\n  Brief ${id} completed! (was at: ${result.from})\n`);
    } else {
      console.log(`\n  Advanced brief ${id}: ${result.from} -> ${result.to}\n`);
    }
  } else {
    console.log(`\n  Cannot advance: ${result.reason}\n`);
  }
}
